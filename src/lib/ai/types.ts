export type NarrativeTone = 'academic' | 'concise' | 'student_friendly' | 'clinical_cautious';

export interface AiNarrativeRequest {
  distributionName: string;
  parameters: Array<{ label: string; value: string | number }>;
  results: Array<{ label: string; value: string | number }>;
  language: 'tr' | 'en';
  tone: NarrativeTone;
}

/** One structured section of the AI report */
export interface AiReportSection {
  title: string;
  content: string;
  formulaLatex?: string; // LaTeX notation, present only when a formula is relevant
}

export interface AiNarrativeResponse {
  sections: AiReportSection[];
  limitations: string[];
}