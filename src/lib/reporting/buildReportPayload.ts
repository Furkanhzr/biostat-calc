import type { ReportPayload, ReportParameter, ReportResult } from './types';

export interface ReportBuilderConfig {
  title: string;
  distributionName: string;
  parameters: Record<string, string | number>;
  results: Record<string, string | number>;
  chartImageBase64?: string;
  deterministicComment?: string;
  limitations?: string[];
  language?: 'tr' | 'en';
}

/**
 * Builds a standardized report payload from distribution-specific data.
 * Pure function.
 */
export function buildReportPayload(config: ReportBuilderConfig): ReportPayload {
  const parameters: ReportParameter[] = Object.entries(config.parameters).map(
    ([label, value]) => ({ label, value })
  );

  const results: ReportResult[] = Object.entries(config.results).map(
    ([label, value]) => ({ label, value })
  );

  return {
    title: config.title,
    distributionName: config.distributionName,
    parameters,
    results,
    chartImageBase64: config.chartImageBase64,
    deterministicComment: config.deterministicComment,
    limitations: config.limitations || [],
    language: config.language || 'tr',
  };
}