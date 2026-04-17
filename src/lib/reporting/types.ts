export interface ReportParameter {
  label: string;
  value: string | number;
}

export interface ReportResult {
  label: string;
  value: string | number;
}

/** One structured section returned by the AI */
export interface AiReportSection {
  title: string;
  content: string;
  formulaLatex?: string;
}

export interface ReportPayload {
  title: string;
  distributionName: string;
  parameters: ReportParameter[];
  results: ReportResult[];
  chartImageBase64?: string;
  deterministicComment?: string;
  /** Structured AI sections (preferred path) */
  aiSections?: AiReportSection[];
  /** Legacy flat narrative — kept for fallback and backward compatibility */
  aiAnalysis?: string;
  limitations?: string[];
  language: 'tr' | 'en';
}