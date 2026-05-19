export type Subject = '국어' | '영어' | '수학' | '과학' | '역사';

export interface SimilarProblem {
  question: string;
  choices?: string[];
  answer: string;
  explanation: string;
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
