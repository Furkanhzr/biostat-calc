import type { ReportPayload } from '../reporting/types';
import type { AiNarrativeRequest, NarrativeTone } from './types';

/**
 * Adapts the generic deterministic ReportPayload to the strict schema expected by the AI backend.
 */
export function adaptReportToAiRequest(
  payload: ReportPayload, 
  tone: NarrativeTone = 'academic'
): AiNarrativeRequest {
  return {
    distributionName: payload.distributionName,
    parameters: payload.parameters,
    results: payload.results,
    language: payload.language,
    tone
  };
}