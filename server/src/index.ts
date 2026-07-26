import cors from "cors";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { questions as seedQuestions } from "./questions.js";
import { readCustomData, writeCustomData, type Difficulty, type QuestionKind, type StoredCategory, type StoredQuestion } from "./store.js";

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(cors());
app.use(express.json());

const seedCategories: StoredCategory[] = [
  { id: "general", name: "معلومات عامة", emoji: "🌍", description: "أسئلة متنوعة من كل المجالات" },
  { id: "sports", name: "رياضة", emoji: "⚽", description: "كرة قدم ورياضات عالمية" },
  { id: "movies", name: "أفلام ومسلسلات", emoji: "🎬", description: "اختبر ذاكرتك السينمائية" },
  { id: "science", name: "علوم", emoji: "🔬", description: "فضاء وطبيعة واكتشافات" },
  { id: "history", name: "تاريخ", emoji: "🏛️", description: "حضارات وأحداث وشخصيات" },
  { id: "technology", name: "تكنولوجيا", emoji: "💻", description: "برمجة وإنترنت وابتكارات" }
];

function seedDifficulty(id: number): Difficulty {
  const mod = id % 3;
  return mod === 1 ? "easy" : mod === 2 ? "medium" : "hard";
}


function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
  }
  return result;
}

function pickLevel(pool: StoredQuestion[], difficulty: Difficulty, preferredCategory: string, count = 10) {
  const level = pool.filter((question) => question.kind === "normal" && question.difficulty === difficulty);
  const preferred = preferredCategory === "all" ? [] : shuffle(level.filter((question) => question.category === preferredCategory));
  const remaining = shuffle(level.filter((question) => preferredCategory === "all" || question.category !== preferredCategory));
  return [...preferred, ...remaining].slice(0, count);
}

function allQuestions(): StoredQuestion[] {
  const custom = readCustomData();
  const deleted = new Set(custom.deletedQuestionIds ?? []);
  const merged = new Map<number, StoredQuestion>();
  seedQuestions.forEach((q) => merged.set(q.id, { ...q, difficulty: seedDifficulty(q.id), kind: "normal" as const }));
  custom.questions.forEach((q) => merged.set(q.id, { ...q, kind: q.kind ?? "normal" as const }));
  return [...merged.values()].filter((q) => !deleted.has(q.id));
}

function allCategories(): StoredCategory[] {
  const custom = readCustomData();
  return [...seedCategories, ...custom.categories];
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", app: "Quizora API" });
});

app.get("/api/categories", (_req, res) => {
  const questions = allQuestions();
  res.json(allCategories().map((category) => ({
    ...category,
    questionCount: questions.filter((q) => q.category === category.id).length
  })));
});

app.get("/api/questions", (req, res) => {
  const category = String(req.query.category ?? "general");
  const difficulty = String(req.query.difficulty ?? "all");
  const requestedLimit = Math.max(Number(req.query.limit) || 5, 1);
  const kind = String(req.query.kind ?? "normal");

  let filtered = allQuestions().filter((question) => question.category === category && question.kind === kind);
  if (["easy", "medium", "hard"].includes(difficulty)) {
    filtered = filtered.filter((question) => question.difficulty === difficulty);
  }

  const limit = Math.min(requestedLimit, filtered.length);
  const shuffled = [...filtered].sort(() => Math.random() - 0.5).slice(0, limit);
  res.json(shuffled);
});


app.get("/api/championship", (req, res) => {
  const category = String(req.query.category ?? "all");
  const pool = allQuestions();
  const easy = pickLevel(pool, "easy", category, 10);
  const medium = pickLevel(pool, "medium", category, 10);
  const hard = pickLevel(pool, "hard", category, 10);

  if (easy.length < 10 || medium.length < 10 || hard.length < 10) {
    return res.status(400).json({
      message: `لإنشاء بطولة كاملة، يجب أن يحتوي بنك الأسئلة على 10 أسئلة سهلة و10 متوسطة و10 صعبة على الأقل. المتوفر: ${easy.length} سهلة، ${medium.length} متوسطة، ${hard.length} صعبة.`
    });
  }

  const boomPool = shuffle(pool.filter((question) => question.kind === "boom"));
  const trueFalsePool = shuffle(pool.filter((question) => question.kind === "truefalse"));
  if (boomPool.length < 2) {
    return res.status(400).json({
      message: `أضف سؤالَي BOOM على الأقل من لوحة التحكم قبل بدء البطولة. المتوفر حاليًا: ${boomPool.length}.`
    });
  }

  if (trueFalsePool.length < 5) {
    return res.status(400).json({ message: `أضف 5 أسئلة صح أو خطأ على الأقل من لوحة التحكم. المتوفر حاليًا: ${trueFalsePool.length}.` });
  }
  return res.json({ questions: [...easy, ...medium, ...hard], boomQuestions: boomPool.slice(0, 2), trueFalseQuestions: trueFalsePool.slice(0, 5) });
});

app.get("/api/admin/questions", (_req, res) => {
  res.json(allQuestions());
});

app.post("/api/admin/categories", (req, res) => {
  const { id, name, emoji, description } = req.body as Partial<StoredCategory>;
  const cleanId = String(id ?? "").trim().toLowerCase().replace(/[^a-z0-9_-]/g, "-");

  if (!cleanId || !String(name ?? "").trim()) {
    return res.status(400).json({ message: "معرّف الفئة واسمها مطلوبان." });
  }

  if (allCategories().some((category) => category.id === cleanId)) {
    return res.status(409).json({ message: "معرّف الفئة مستخدم مسبقًا." });
  }

  const category: StoredCategory = {
    id: cleanId,
    name: String(name).trim(),
    emoji: String(emoji ?? "❓").trim() || "❓",
    description: String(description ?? "فئة أسئلة جديدة").trim()
  };

  const data = readCustomData();
  data.categories.push(category);
  writeCustomData(data);
  return res.status(201).json(category);
});

app.post("/api/admin/questions", (req, res) => {
  const { category, difficulty, kind, text, options, correctAnswer } = req.body as Partial<StoredQuestion>;
  const validKind: QuestionKind = kind === "boom" ? "boom" : kind === "truefalse" ? "truefalse" : "normal";
  const expectedOptions = validKind === "truefalse" ? 2 : 4;
  const cleanOptions = Array.isArray(options) ? options.slice(0, expectedOptions).map(String).map((x) => x.trim()) : [];
  const answer = Number(correctAnswer);
  if (!allCategories().some((item) => item.id === category)) return res.status(400).json({ message: "الفئة غير موجودة." });
  if (!String(text ?? "").trim() || cleanOptions.length !== expectedOptions || cleanOptions.some((x) => !x)) return res.status(400).json({ message: validKind === "truefalse" ? "اكتب العبارة وحدد صح أو خطأ." : "اكتب السؤال وأربع إجابات كاملة." });
  if (!Array.from({length: expectedOptions},(_,i)=>i).includes(answer)) return res.status(400).json({ message: "حدد الإجابة الصحيحة." });
  const validDifficulty: Difficulty = validKind === "normal" && ["easy", "medium", "hard"].includes(String(difficulty)) ? difficulty as Difficulty : "hard";
  const data = readCustomData();
  const maxId = Math.max(0, ...allQuestions().map((q) => q.id), ...data.questions.map((q) => q.id));
  const question: StoredQuestion = { id: maxId + 1, category: String(category), difficulty: validDifficulty, kind: validKind, text: String(text).trim(), options: cleanOptions, correctAnswer: answer };
  data.questions.push(question); writeCustomData(data); return res.status(201).json(question);
});

app.put("/api/admin/questions/:id", (req, res) => {
  const id = Number(req.params.id);
  const existing = allQuestions().find((q) => q.id === id);
  if (!existing) return res.status(404).json({ message: "السؤال غير موجود." });
  const kind: QuestionKind = req.body.kind === "boom" ? "boom" : req.body.kind === "truefalse" ? "truefalse" : "normal";
  const expectedOptions = kind === "truefalse" ? 2 : 4;
  const options = Array.isArray(req.body.options) ? req.body.options.slice(0, expectedOptions).map(String).map((x:string)=>x.trim()) : [];
  const correctAnswer = Number(req.body.correctAnswer);
  if (!String(req.body.text ?? "").trim() || options.length !== expectedOptions || options.some((x:string)=>!x) || correctAnswer < 0 || correctAnswer >= expectedOptions) return res.status(400).json({ message: "بيانات السؤال غير مكتملة." });
  const updated: StoredQuestion = { id, category: String(req.body.category ?? existing.category), difficulty: kind === "normal" ? (req.body.difficulty as Difficulty) : "hard", kind, text: String(req.body.text).trim(), options, correctAnswer };
  const data = readCustomData();
  data.questions = data.questions.filter((q) => q.id !== id); data.questions.push(updated);
  data.deletedQuestionIds = (data.deletedQuestionIds ?? []).filter((value) => value !== id);
  writeCustomData(data); return res.json(updated);
});

app.delete("/api/admin/questions/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!allQuestions().some((q) => q.id === id)) return res.status(404).json({ message: "السؤال غير موجود." });
  const data = readCustomData();
  data.questions = data.questions.filter((q) => q.id !== id);
  data.deletedQuestionIds = [...new Set([...(data.deletedQuestionIds ?? []), id])];
  writeCustomData(data); return res.status(204).send();
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDist = path.resolve(__dirname, "../../client/dist");

if (process.env.NODE_ENV === "production") {
  app.use(express.static(clientDist));
  app.get("*", (_req, res) => res.sendFile(path.join(clientDist, "index.html")));
}

app.listen(PORT, () => {
  console.log(`Quizora API running on http://localhost:${PORT}`);
});
