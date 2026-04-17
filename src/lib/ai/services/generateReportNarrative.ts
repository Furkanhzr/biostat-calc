import type { ReportPayload } from '../../reporting/types';
import type { NarrativeTone } from '../types';
import { adaptReportToAiRequest } from '../adapters';
import { fetchAiNarrative } from '../client';
import { getFallbackNarrative } from '../fallback';
import { getDeterministicFormula } from '../../reporting/formulas';

/**
 * Orchestrator: Attempts AI narrative generation and merges structured sections into the payload.
 * Falls back to deterministic output gracefully if AI is unavailable.
 */
export async function enhanceReportWithAi(
  payload: ReportPayload,
  tone: NarrativeTone = 'academic'
): Promise<ReportPayload> {
  const request = adaptReportToAiRequest(payload, tone);
  const safeFormula = getDeterministicFormula(payload.distributionName);

  try {
    const aiResponse = await fetchAiNarrative(request);
    
    // Ensure the first section (if present) always has the deterministic formula if available
    const sections = [...aiResponse.sections];
    if (sections.length > 0 && safeFormula) {
      sections[0].formulaLatex = safeFormula;
    }

    return {
      ...payload,
      aiSections: sections,
      limitations: [
        ...(payload.limitations || []),
        ...aiResponse.limitations,
      ],
    };
  } catch (error) {
    console.warn('AI generation failed, using deterministic fallback.', error);
    const fallback = getFallbackNarrative(payload.language);

    const fallbackSections = [...fallback.sections];
    if (fallbackSections.length > 0 && safeFormula) {
      fallbackSections[0].formulaLatex = safeFormula;
    }

    return {
      ...payload,
      aiSections:  fallbackSections,
      aiAnalysis:  fallback.narrative,
      limitations: [
        ...(payload.limitations || []),
        ...fallback.limitations,
      ],
    };
  }
}