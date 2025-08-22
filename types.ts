export interface MCQ {
  question: string;
  options: string[];
  answer: string;
}

export interface TrueFalseQuestion {
  question: string;
  answer: boolean;
}

export interface Quiz {
  mcqs: MCQ[];
  trueFalse: TrueFalseQuestion[];
}

export type Difficulty = 'Beginner' | 'Easy' | 'Medium' | 'Hard' | 'Expert';

export interface QuizConfig {
  sourceText: string;
  numMCQs: number;
  numTrueFalse: number;
  difficulty: Difficulty;
}