import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export type Difficulty = "easy" | "medium" | "hard";
export type QuestionKind = "normal" | "boom" | "truefalse";

export type StoredCategory = {
  id: string;
  name: string;
  emoji: string;
  description: string;
};

export type StoredQuestion = {
  id: number;
  category: string;
  difficulty: Difficulty;
  kind: QuestionKind;
  text: string;
  options: string[];
  correctAnswer: number;
};

type CustomData = {
  categories: StoredCategory[];
  questions: StoredQuestion[];
  deletedQuestionIds?: number[];
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataFile = path.resolve(__dirname, "../data/custom-data.json");

const emptyData: CustomData = { categories: [], questions: [], deletedQuestionIds: [] };

function ensureFile() {
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify(emptyData, null, 2), "utf8");
  }
}

export function readCustomData(): CustomData {
  ensureFile();
  try {
    const parsed = JSON.parse(fs.readFileSync(dataFile, "utf8")) as CustomData;
    return { categories: parsed.categories ?? [], questions: parsed.questions ?? [], deletedQuestionIds: parsed.deletedQuestionIds ?? [] };
  } catch {
    return emptyData;
  }
}

export function writeCustomData(data: CustomData) {
  ensureFile();
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2), "utf8");
}
