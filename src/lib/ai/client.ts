import type { AiNarrativeRequest, AiNarrativeResponse } from './types';

// Simple in-memory cache to prevent duplicate API calls for the same exact input in a single session
const responseCache = new Map<string, AiNarrativeResponse>();

// In-flight request cache to deduplicate simultaneous API calls from the UI
const inFlightRequests = new Map<string, Promise<AiNarrativeResponse>>();

/**
 * Creates a stable cache key by sorting parameters and results
 * to ensure `{a:1, b:2}` and `{b:2, a:1}` yield the same string.
 */
function generateStableCacheKey(request: AiNarrativeRequest): string {
  const stableParams = [...request.parameters].sort((a, b) => a.label.localeCompare(b.label));
  const stableResults = [...request.results].sort((a, b) => a.label.localeCompare(b.label));
  
  return JSON.stringify({
    distributionName: request.distributionName,
    language: request.language,
    tone: request.tone,
    parameters: stableParams,
    results: stableResults
  });
}

/**
 * Client function to communicate with our AI backend.
 * Frontend does NOT know whether this is an API LLM or Local LLM.
 */
export async function fetchAiNarrative(request: AiNarrativeRequest): Promise<AiNarrativeResponse> {
  const cacheKey = generateStableCacheKey(request);
  
  // 1. Check persistent cache
  if (responseCache.has(cacheKey)) {
    console.debug('[AI Client] 🟢 Cache hit for:', request.distributionName);
    return responseCache.get(cacheKey)!;
  }

  // 2. Check in-flight requests (Deduplication)
  if (inFlightRequests.has(cacheKey)) {
    console.debug('[AI Client] 🟡 Joining in-flight request for:', request.distributionName);
    return inFlightRequests.get(cacheKey)!;
  }

  console.debug('[AI Client] 🔴 Cache miss, making API call for:', request.distributionName);

  // 3. Create the fetch promise
  const requestPromise = (async () => {
    try {
      const response = await fetch('/api/report/ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(request)
      });

      if (!response.ok) {
        throw new Error(`AI Request failed with status ${response.status}`);
      }

      const data = await response.json() as AiNarrativeResponse;
      
      // Store in persistent cache and remove from in-flight on success
      responseCache.set(cacheKey, data);
      inFlightRequests.delete(cacheKey);
      
      return data;
    } catch (error) {
      // Remove from in-flight on failure
      inFlightRequests.delete(cacheKey);
      throw error;
    }
  })();

  // Store promise immediately in the in-flight map
  inFlightRequests.set(cacheKey, requestPromise);
  
  return requestPromise;
}