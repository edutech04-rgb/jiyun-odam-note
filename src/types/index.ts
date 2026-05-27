export type Subject = '국어' | '영어' | '수학' | '과학' | '역사';

export interface SimilarProblem {
  question: string;
  choices?: string[];
  answer: string;
  explanation: string;
  /** /api/generate 응답을 직접 SimilarProblem 슬롯에 넣을 수 있도록 옵셔널 필드 */
  figureSpec?: unknown;
  tikz?: string | null;
  latex?: string | null;
  svg?: string | null;
  figureWarnings?: string[];
  figureErrors?: string[];
}

export interface FillBlank {
  sentence: string;
  answer: string;
}

export interface AnalyzeResult {
  topic: string;
  unitSummary: string;
  keyConcepts: string[];
  similarProblems: SimilarProblem[];
  fillBlanks: FillBlank[];
}
