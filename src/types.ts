
export interface Question {
  id: number;
  text: string;
}

export interface Dimension {
  id: number;
  title: string;
  questions: Question[];
}

export interface ResultLevel {
  min: number;
  max: number;
  label: string;
  color: string;
  message: string;
  typeSugerido: string;
}

export type Answers = Record<number, number>;
