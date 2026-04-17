import type { AiNarrativeResponse } from './types';

/**
 * Fallback used when the AI service is unavailable.
 * Returns a sections[] structure matching AiNarrativeResponse,
 * plus a legacy narrative string for any remaining backward-compat paths.
 */
export function getFallbackNarrative(language: 'tr' | 'en'): AiNarrativeResponse & { narrative: string } {
  const isTr = language === 'tr';

  return {
    sections: [
      {
        title: isTr ? 'Yapay Zeka Analizi Kullanılamıyor' : 'AI Analysis Unavailable',
        content: isTr
          ? 'Yapay zeka analiz motoruna şu anda ulaşılamıyor. Lütfen yukarıdaki kesin istatistiksel sonuçları dikkate alınız.'
          : 'The AI analysis engine is currently unavailable. Please refer to the deterministic statistical results above.',
      },
    ],
    // Legacy flat string for backward compatibility
    narrative: isTr
      ? 'Yapay zeka analiz motoruna şu anda ulaşılamıyor. Lütfen yukarıdaki kesin istatistiksel sonuçları dikkate alınız.'
      : 'The AI analysis engine is currently unavailable. Please refer to the deterministic statistical results above.',
    limitations: [
      isTr
        ? 'Bu rapordaki veriler yalnızca kesin istatistiksel hesaplamaları içerir; AI yorumlaması yapılamamıştır.'
        : 'This report contains only deterministic calculations; an AI interpretation could not be provided.',
    ],
  };
}