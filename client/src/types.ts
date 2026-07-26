export type Difficulty = "easy" | "medium" | "hard";
export type QuestionKind = "normal" | "boom" | "truefalse";

export type Category = {
  id: string;
  name: string;
  emoji: string;
  description: string;
  questionCount?: number;
};

export type Question = {
  id: number;
  category: string;
  difficulty: Difficulty;
  kind?: QuestionKind;
  text: string;
  options: string[];
  correctAnswer: number;
};
