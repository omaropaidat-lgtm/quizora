import { useEffect, useMemo, useState } from "react";
import { Bomb, Brain, Crown, Lock, Medal, PartyPopper, Play, Plus, RotateCcw, Settings, Shield, Sparkles, Trophy, Zap, Trash2, Pencil, Save, X, Gift } from "lucide-react";
import type { Category, Difficulty, Question, QuestionKind } from "./types";

type Screen = "home" | "setup" | "game" | "result" | "admin";
type Phase = "betting" | "teamAAnswer" | "teamBAnswer" | "reveal" | "levelTransition" | "allInAnswer" | "allInReveal";
type MiniGame = "none" | "transitionRps" | "rpsWinner" | "trueFalse" | "transitionBoxes" | "boxesA" | "boxesB" | "transitionScramble" | "scrambleBuzzer" | "scrambleAnswer" | "miniResult";
type TeamKey = "a" | "b";
type Team = { name: string; score: number; bet: number; answer: number | null; allInUsed: boolean; allInProtected: boolean };
type RoundPayload = { questions: Question[]; boomQuestions: Question[]; trueFalseQuestions: Question[] };

const INITIAL_SCORE = 1000;
const BET_OPTIONS = [50, 100, 200, 300];
const TIME_OPTIONS = [10, 15, 20, 30];
const ROUND_SIZE = 30;

const RAW_SCRAMBLED_WORDS = [
  {
    scrambled: "ن ا د ل أ ر",
    answer: "الأردن",
    options: [
      "النحاس",
      "الفضة",
      "الأردن",
      "المريخ"
    ]
  },
  {
    scrambled: "ي ل ط س ن ف",
    answer: "فلسطين",
    options: [
      "باريس",
      "الجزائر",
      "فلسطين",
      "القمر"
    ]
  },
  {
    scrambled: "ة ه ا ق ا ل ر",
    answer: "القاهرة",
    options: [
      "القاهرة",
      "برلين",
      "الخوارزمية",
      "البرمجة"
    ]
  },
  {
    scrambled: "د د ب ا غ",
    answer: "بغداد",
    options: [
      "المسرح",
      "الحديد",
      "بغداد",
      "الجزائر"
    ]
  },
  {
    scrambled: "د م ق ش",
    answer: "دمشق",
    options: [
      "دمشق",
      "الذهب",
      "الخوارزمية",
      "الجغرافيا"
    ]
  },
  {
    scrambled: "ب ي ت ر و",
    answer: "بيروت",
    options: [
      "أوتاوا",
      "بيروت",
      "القاهرة",
      "بكين"
    ]
  },
  {
    scrambled: "ي ا ض ا ر ل",
    answer: "الرياض",
    options: [
      "الرياض",
      "الخرطوم",
      "الأكسجين",
      "الفضة"
    ]
  },
  {
    scrambled: "ل د و ح ة ا",
    answer: "الدوحة",
    options: [
      "الإنترنت",
      "دمشق",
      "الفضة",
      "الدوحة"
    ]
  },
  {
    scrambled: "ط م س ق",
    answer: "مسقط",
    options: [
      "الموسيقى",
      "الإنترنت",
      "أثينا",
      "مسقط"
    ]
  },
  {
    scrambled: "ا م ا ة م ل ن",
    answer: "المنامة",
    options: [
      "المريخ",
      "المجهر",
      "المنامة",
      "الحضارة"
    ]
  },
  {
    scrambled: "ا ر ا ب ل ط",
    answer: "الرباط",
    options: [
      "عطارد",
      "دمشق",
      "الرباط",
      "برلين"
    ]
  },
  {
    scrambled: "ا ل ا ئ ز ر ج",
    answer: "الجزائر",
    options: [
      "برلين",
      "الجزائر",
      "طرابلس",
      "مسقط"
    ]
  },
  {
    scrambled: "ن ت س و",
    answer: "تونس",
    options: [
      "تونس",
      "روما",
      "الذهب",
      "المشتري"
    ]
  },
  {
    scrambled: "ا ط ب ل ر س",
    answer: "طرابلس",
    options: [
      "برازيليا",
      "زحل",
      "طرابلس",
      "فلسطين"
    ]
  },
  {
    scrambled: "ر و ل خ ط ا م",
    answer: "الخرطوم",
    options: [
      "الخرطوم",
      "المجهر",
      "الرياض",
      "أوتاوا"
    ]
  },
  {
    scrambled: "و ك ي و ط",
    answer: "طوكيو",
    options: [
      "الرياض",
      "طوكيو",
      "أثينا",
      "برازيليا"
    ]
  },
  {
    scrambled: "ن ي ب ك",
    answer: "بكين",
    options: [
      "الخوارزمية",
      "بكين",
      "الجزائر",
      "باريس"
    ]
  },
  {
    scrambled: "ي د ر د م",
    answer: "مدريد",
    options: [
      "الذهب",
      "مدريد",
      "الجزائر",
      "النحاس"
    ]
  },
  {
    scrambled: "ي ر س ب ا",
    answer: "باريس",
    options: [
      "المنامة",
      "مسقط",
      "الكربون",
      "باريس"
    ]
  },
  {
    scrambled: "و ر م ا",
    answer: "روما",
    options: [
      "زحل",
      "مدريد",
      "الأكسجين",
      "روما"
    ]
  },
  {
    scrambled: "ن ر ل ي ب",
    answer: "برلين",
    options: [
      "مسقط",
      "لندن",
      "برلين",
      "القمر"
    ]
  },
  {
    scrambled: "ث ي ن ا أ",
    answer: "أثينا",
    options: [
      "الجزائر",
      "الذهب",
      "الحضارة",
      "أثينا"
    ]
  },
  {
    scrambled: "ن د ل ن",
    answer: "لندن",
    options: [
      "لندن",
      "الخرطوم",
      "النحاس",
      "فلسطين"
    ]
  },
  {
    scrambled: "أ و ت ا ا و",
    answer: "أوتاوا",
    options: [
      "مدريد",
      "أوتاوا",
      "المكتبة",
      "الحضارة"
    ]
  },
  {
    scrambled: "ي ر ل ا ا ي ب ز",
    answer: "برازيليا",
    options: [
      "المنامة",
      "بكين",
      "برازيليا",
      "التلسكوب"
    ]
  },
  {
    scrambled: "ت ر ل م ي ا ش",
    answer: "المشتري",
    options: [
      "الذهب",
      "المشتري",
      "فلسطين",
      "لندن"
    ]
  },
  {
    scrambled: "ا د ط ع ر",
    answer: "عطارد",
    options: [
      "طرابلس",
      "الإنترنت",
      "تونس",
      "عطارد"
    ]
  },
  {
    scrambled: "ر م خ ي ل ا",
    answer: "المريخ",
    options: [
      "المريخ",
      "الجزائر",
      "المسرح",
      "الإنترنت"
    ]
  },
  {
    scrambled: "ح ل ز",
    answer: "زحل",
    options: [
      "زحل",
      "الموسيقى",
      "برلين",
      "باريس"
    ]
  },
  {
    scrambled: "ا ل ر ق م",
    answer: "القمر",
    options: [
      "القاهرة",
      "القمر",
      "الإنترنت",
      "الجزائر"
    ]
  },
  {
    scrambled: "س أ ا ج ل ن ي ك",
    answer: "الأكسجين",
    options: [
      "الفضة",
      "الأكسجين",
      "القمر",
      "برازيليا"
    ]
  },
  {
    scrambled: "ي ت ن ا ن ج ر و ل ي",
    answer: "النيتروجين",
    options: [
      "الجزائر",
      "النيتروجين",
      "باريس",
      "الإنترنت"
    ]
  },
  {
    scrambled: "ل ه د ج ر ي ن ا ي و",
    answer: "الهيدروجين",
    options: [
      "أوتاوا",
      "الأردن",
      "الهيدروجين",
      "زحل"
    ]
  },
  {
    scrambled: "ن ل ر و ب ا ك",
    answer: "الكربون",
    options: [
      "النحاس",
      "النيتروجين",
      "بيروت",
      "الكربون"
    ]
  },
  {
    scrambled: "ا ل ه ب ذ",
    answer: "الذهب",
    options: [
      "لندن",
      "الذهب",
      "عطارد",
      "أثينا"
    ]
  },
  {
    scrambled: "ل ف ض ة ا",
    answer: "الفضة",
    options: [
      "الحديد",
      "طرابلس",
      "الفضة",
      "الجغرافيا"
    ]
  },
  {
    scrambled: "ل ا ح ا س ن",
    answer: "النحاس",
    options: [
      "برازيليا",
      "النحاس",
      "فلسطين",
      "الرياض"
    ]
  },
  {
    scrambled: "ي ا ح د ل د",
    answer: "الحديد",
    options: [
      "الحديد",
      "أوتاوا",
      "التلسكوب",
      "طرابلس"
    ]
  },
  {
    scrambled: "ج ا م ر ل ه",
    answer: "المجهر",
    options: [
      "تونس",
      "الخوارزمية",
      "المشتري",
      "المجهر"
    ]
  },
  {
    scrambled: "و ك ب ل ت ل ا س",
    answer: "التلسكوب",
    options: [
      "الرياض",
      "روما",
      "التلسكوب",
      "برلين"
    ]
  },
  {
    scrambled: "و س ب ا ا ل ح",
    answer: "الحاسوب",
    options: [
      "طوكيو",
      "الفضة",
      "الحاسوب",
      "المريخ"
    ]
  },
  {
    scrambled: "ل ا ن ر ت إ ت ن",
    answer: "الإنترنت",
    options: [
      "التاريخ",
      "المكتبة",
      "الكربون",
      "الإنترنت"
    ]
  },
  {
    scrambled: "ا ة م ل ب ر ج",
    answer: "البرمجة",
    options: [
      "الفضة",
      "الإنترنت",
      "الدوحة",
      "البرمجة"
    ]
  },
  {
    scrambled: "ي ا ة ر م خ ا ز و ل",
    answer: "الخوارزمية",
    options: [
      "الذهب",
      "الخوارزمية",
      "النيتروجين",
      "القمر"
    ]
  },
  {
    scrambled: "ي ت ل ر ا خ ا",
    answer: "التاريخ",
    options: [
      "الأردن",
      "دمشق",
      "التاريخ",
      "المسرح"
    ]
  },
  {
    scrambled: "ي ف غ ج ا ا ل ر ا",
    answer: "الجغرافيا",
    options: [
      "الكربون",
      "الحضارة",
      "المجهر",
      "الجغرافيا"
    ]
  },
  {
    scrambled: "ض ر ا ة ا ح ل",
    answer: "الحضارة",
    options: [
      "الحضارة",
      "تونس",
      "المكتبة",
      "الموسيقى"
    ]
  },
  {
    scrambled: "ل م ب ك ا ت ة",
    answer: "المكتبة",
    options: [
      "المكتبة",
      "القمر",
      "النيتروجين",
      "فلسطين"
    ]
  },
  {
    scrambled: "م ر ح س ل ا",
    answer: "المسرح",
    options: [
      "المسرح",
      "الأردن",
      "الخرطوم",
      "الكربون"
    ]
  },
  {
    scrambled: "ى و ل ي ا م س ق",
    answer: "الموسيقى",
    options: [
      "الأكسجين",
      "بكين",
      "الأردن",
      "الموسيقى"
    ]
  }
];

// Generate plausible distractors for scrambled words from other words of similar length.
const SCRAMBLED_WORDS = RAW_SCRAMBLED_WORDS.map((item, index, all) => {
  const candidates = all
    .map((entry) => entry.answer)
    .filter((answer) => answer !== item.answer)
    .sort((a, b) => Math.abs(a.length - item.answer.length) - Math.abs(b.length - item.answer.length));
  const offset = index % Math.max(1, candidates.length - 2);
  const options = [item.answer, ...candidates.slice(offset, offset + 3)];
  return { ...item, options: options.sort(() => Math.random() - 0.5) };
});

const API_BASE = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");
const apiUrl = (path: string) => `${API_BASE}${path}`;

const LUCK_BOX_OUTCOMES = [
  { label: "+300 نقطة", kind: "add", value: 300 },
  { label: "+150 نقطة", kind: "add", value: 150 },
  { label: "تبديل النقاط", kind: "swap", value: 0 },
  { label: "خسارة 200", kind: "subtract", value: 200 },
  { label: "حماية All In", kind: "protect", value: 0 }
] as const;

function shuffleItems<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
  return copy;
}

function makeTeam(name: string): Team {
  return { name, score: INITIAL_SCORE, bet: 100, answer: null, allInUsed: false, allInProtected: false };
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [introVisible, setIntroVisible] = useState(true);
  const [playerNames, setPlayerNames] = useState("");
  const [dividedTeams, setDividedTeams] = useState<{ a: string[]; b: string[] } | null>(null);
  const [phase, setPhase] = useState<Phase>("betting");
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [questionTime, setQuestionTime] = useState(20);
  const [teamA, setTeamA] = useState<Team>(makeTeam("الفريق البنفسجي"));
  const [teamB, setTeamB] = useState<Team>(makeTeam("الفريق الفيروزي"));
  const [teamAName, setTeamAName] = useState("الفريق البنفسجي");
  const [teamBName, setTeamBName] = useState("الفريق الفيروزي");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [boomQuestions, setBoomQuestions] = useState<Question[]>([]);
  const [trueFalseQuestions, setTrueFalseQuestions] = useState<Question[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(questionTime);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [transitionLevel, setTransitionLevel] = useState<Difficulty>("medium");
  const [allInTeam, setAllInTeam] = useState<TeamKey | null>(null);
  const [allInQuestion, setAllInQuestion] = useState<Question | null>(null);
  const [allInAnswer, setAllInAnswer] = useState<number | null>(null);
  const [forcedWinner, setForcedWinner] = useState<TeamKey | null>(null);
  const [resultReason, setResultReason] = useState("");
  const [miniGame, setMiniGame] = useState<MiniGame>("none");
  const [pendingNextIndex, setPendingNextIndex] = useState<number | null>(null);
  const [miniTeam, setMiniTeam] = useState<TeamKey | null>(null);
  const [trueFalseIndex, setTrueFalseIndex] = useState(0);
  const [trueFalseCorrect, setTrueFalseCorrect] = useState(0);
  const [trueFalseTimeLeft, setTrueFalseTimeLeft] = useState(15);
  const [miniMessage, setMiniMessage] = useState("");
  const [luckBoxes, setLuckBoxes] = useState(() => shuffleItems(LUCK_BOX_OUTCOMES));
  const [openedBoxes, setOpenedBoxes] = useState<number[]>([]);
  const [boxOpening, setBoxOpening] = useState(false);
  const [scramble, setScramble] = useState(SCRAMBLED_WORDS[0]);
  const [scrambleTeam, setScrambleTeam] = useState<TeamKey | null>(null);

  const currentQuestion = questions[questionIndex];
  const activeQuestion = phase === "allInAnswer" || phase === "allInReveal" ? allInQuestion : currentQuestion;
  const selectedCategoryData = useMemo(() => categories.find((category) => category.id === selectedCategory), [categories, selectedCategory]);
  const progress = questions.length ? ((questionIndex + 1) / questions.length) * 100 : 0;
  const activeTeam = phase === "teamAAnswer" ? teamA : phase === "teamBAnswer" ? teamB : allInTeam === "a" ? teamA : teamB;
  const currentLevel = currentQuestion?.difficulty ?? "easy";
  const allInUnlocked = questionIndex >= 28;

  async function loadCategories() {
    const response = await fetch(apiUrl("/api/categories"));
    const data: Category[] = await response.json();
    setCategories(data);
  }

  useEffect(() => { loadCategories().catch(() => setNotice("تعذر تحميل الفئات.")); }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setIntroVisible(false), 3600);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (screen !== "game" || !activeQuestion || !["teamAAnswer", "teamBAnswer", "allInAnswer"].includes(phase)) return;
    if (timeLeft <= 0) { submitAnswer(-1); return; }
    const timer = window.setTimeout(() => setTimeLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [screen, phase, timeLeft, activeQuestion]);

  useEffect(() => {
    if (screen !== "game" || miniGame !== "trueFalse") return;
    if (trueFalseTimeLeft <= 0) {
      setMiniMessage(`${miniTeam === "a" ? teamA.name : teamB.name} انتهى وقته! أجاب ${trueFalseCorrect} من ${trueFalseQuestions.length} وربح ${trueFalseCorrect * 75} نقطة.`);
      setMiniGame("miniResult");
      return;
    }
    const timer = window.setTimeout(() => setTrueFalseTimeLeft((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [screen, miniGame, trueFalseTimeLeft, miniTeam, trueFalseCorrect, teamA.name, teamB.name]);

  function dividePlayers() {
    const names = playerNames
      .split(/[\n،,]+/)
      .map((name) => name.trim())
      .filter(Boolean);

    if (names.length < 2) {
      setNotice("اكتب اسمين على الأقل حتى نقسم الفرق.");
      setDividedTeams(null);
      return;
    }

    const shuffled = shuffleItems(names);
    const a: string[] = [];
    const b: string[] = [];
    shuffled.forEach((name, index) => (index % 2 === 0 ? a : b).push(name));
    setDividedTeams({ a, b });
    setTeamAName("الفريق الذهبي");
    setTeamBName("الفريق الأسود");
    setNotice("");
  }

  async function startGame() {
    setLoading(true); setNotice("");
    try {
      const params = new URLSearchParams({ category: selectedCategory });
      const response = await fetch(apiUrl(`/api/championship?${params}`));
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "تعذر تجهيز البطولة");
      const payload = data as RoundPayload;
      if (payload.questions.length !== ROUND_SIZE) throw new Error("بنك الأسئلة لا يحتوي العدد المطلوب للبطولة.");

      setTeamA(makeTeam(teamAName.trim() || "الفريق الأول"));
      setTeamB(makeTeam(teamBName.trim() || "الفريق الثاني"));
      setQuestions(payload.questions); setBoomQuestions(payload.boomQuestions); setTrueFalseQuestions(payload.trueFalseQuestions);
      setQuestionIndex(0); setPhase("betting"); setTimeLeft(questionTime); setScreen("game");
      setForcedWinner(null); setResultReason(""); setAllInTeam(null); setAllInQuestion(null); setAllInAnswer(null); setMiniGame("none"); setPendingNextIndex(null); setMiniTeam(null); setMiniMessage(""); setLuckBoxes(shuffleItems(LUCK_BOX_OUTCOMES)); setOpenedBoxes([]);
    } catch (error) { setNotice(error instanceof Error ? error.message : "حدث خطأ غير متوقع"); }
    finally { setLoading(false); }
  }

  function confirmBets() {
    const validA = Math.min(teamA.bet, teamA.score);
    const validB = Math.min(teamB.bet, teamB.score);
    if (validA <= 0 || validB <= 0) return;
    setTeamA((team) => ({ ...team, bet: validA, answer: null }));
    setTeamB((team) => ({ ...team, bet: validB, answer: null }));
    setTimeLeft(questionTime); setPhase("teamAAnswer");
  }

  function submitAnswer(answerIndex: number) {
    if (phase === "allInAnswer") { resolveAllIn(answerIndex); return; }
    if (!currentQuestion) return;
    if (phase === "teamAAnswer") {
      setTeamA((team) => ({ ...team, answer: answerIndex }));
      setTimeLeft(questionTime); setPhase("teamBAnswer"); return;
    }
    if (phase === "teamBAnswer") {
      const aCorrect = teamA.answer === currentQuestion.correctAnswer;
      const bCorrect = answerIndex === currentQuestion.correctAnswer;
      setTeamA((team) => ({ ...team, score: Math.max(0, team.score + (aCorrect ? team.bet : -team.bet)) }));
      setTeamB((team) => ({ ...team, answer: answerIndex, score: Math.max(0, team.score + (bCorrect ? team.bet : -team.bet)) }));
      setPhase("reveal");
    }
  }

  function activateAllIn(teamKey: TeamKey) {
    const team = teamKey === "a" ? teamA : teamB;
    if (!allInUnlocked || team.allInUsed || team.score <= 0) return;
    const index = teamKey === "a" ? 0 : 1;
    const question = boomQuestions[index] ?? boomQuestions[0] ?? questions[questions.length - 1];
    setAllInTeam(teamKey); setAllInQuestion(question); setAllInAnswer(null);
    if (teamKey === "a") setTeamA((value) => ({ ...value, allInUsed: true }));
    else setTeamB((value) => ({ ...value, allInUsed: true }));
    setTimeLeft(questionTime); setPhase("allInAnswer");
  }

  function resolveAllIn(answerIndex: number) {
    if (!allInQuestion || !allInTeam) return;
    const correct = answerIndex === allInQuestion.correctAnswer;
    setAllInAnswer(answerIndex);
    const protectedTeam = allInTeam === "a" ? teamA.allInProtected : teamB.allInProtected;
    if (allInTeam === "a") setTeamA((team) => ({ ...team, score: correct ? team.score * 2 : protectedTeam ? team.score : 0, allInProtected: correct ? team.allInProtected : false }));
    else setTeamB((team) => ({ ...team, score: correct ? team.score * 2 : protectedTeam ? team.score : 0, allInProtected: correct ? team.allInProtected : false }));
    setPhase("allInReveal");
    if (!correct && !protectedTeam) {
      const winner: TeamKey = allInTeam === "a" ? "b" : "a";
      setForcedWinner(winner);
      setResultReason(`${allInTeam === "a" ? teamA.name : teamB.name} أخفق في سؤال الـ Boom وخسر كل نقاطه.`);
    } else if (!correct && protectedTeam) {
      setResultReason(`درع الحماية أنقذ ${allInTeam === "a" ? teamA.name : teamB.name}: لم يخسر نقاطه وتستمر المباراة.`);
    }
  }

  function continueAfterAllIn() {
    if (forcedWinner) { setScreen("result"); return; }
    setAllInTeam(null); setAllInQuestion(null); setAllInAnswer(null); setPhase("betting"); setTimeLeft(questionTime);
  }

  function prepareNextQuestion(nextIndex: number) {
    setQuestionIndex(nextIndex);
    setTeamA((team) => ({ ...team, bet: Math.min(100, team.score), answer: null }));
    setTeamB((team) => ({ ...team, bet: Math.min(100, team.score), answer: null }));
    setTimeLeft(questionTime);
    if (nextIndex === 10 || nextIndex === 20) {
      setTransitionLevel(nextIndex === 10 ? "medium" : "hard"); setPhase("levelTransition");
    } else setPhase("betting");
  }

  function nextQuestion() {
    if (questionIndex >= questions.length - 1) { setScreen("result"); return; }
    const nextIndex = questionIndex + 1;
    if (questionIndex === 9) {
      setPendingNextIndex(nextIndex); setMiniTeam(null); setMiniMessage(""); setMiniGame("transitionRps"); return;
    }
    if (questionIndex === 14) {
      setPendingNextIndex(nextIndex); setMiniMessage(""); setLuckBoxes(shuffleItems(LUCK_BOX_OUTCOMES)); setOpenedBoxes([]); setMiniGame("transitionBoxes"); return;
    }
    if (questionIndex === 19) {
      setPendingNextIndex(nextIndex); setScramble(SCRAMBLED_WORDS[Math.floor(Math.random() * SCRAMBLED_WORDS.length)]); setScrambleTeam(null); setMiniMessage(""); setMiniGame("transitionScramble"); return;
    }
    prepareNextQuestion(nextIndex);
  }

  function chooseRpsWinner(winner: TeamKey) {
    setMiniTeam(winner);
    setTrueFalseIndex(0);
    setTrueFalseCorrect(0);
    setTrueFalseTimeLeft(15);
    setMiniMessage(`${winner === "a" ? teamA.name : teamB.name} فاز بحجرة ورقة مقص وسيخوض تحدي صح أو خطأ!`);
    setMiniGame("trueFalse");
  }

  function answerTrueFalse(answer: boolean) {
    const question = trueFalseQuestions[trueFalseIndex];
    const correct = question && question.correctAnswer === (answer ? 0 : 1);
    if (correct && miniTeam) {
      if (miniTeam === "a") setTeamA((team) => ({ ...team, score: team.score + 75 }));
      else setTeamB((team) => ({ ...team, score: team.score + 75 }));
      setTrueFalseCorrect((value) => value + 1);
    }
    if (trueFalseIndex === trueFalseQuestions.length - 1) {
      const total = trueFalseCorrect + (correct ? 1 : 0);
      setMiniMessage(`${miniTeam === "a" ? teamA.name : teamB.name} أجاب ${total} من ${trueFalseQuestions.length} وربح ${total * 75} نقطة.`); setMiniGame("miniResult");
    } else setTrueFalseIndex((value) => value + 1);
  }

  function openLuckBox(teamKey: TeamKey, boxIndex: number) {
    if (boxOpening || openedBoxes.includes(boxIndex)) return;
    setBoxOpening(true);
    const outcome = luckBoxes[boxIndex];
    window.setTimeout(() => {
      if (outcome.kind === "swap") {
        const oldA = teamA.score; const oldB = teamB.score;
        setTeamA((team) => ({ ...team, score: oldB }));
        setTeamB((team) => ({ ...team, score: oldA }));
      } else if (outcome.kind === "protect") {
        if (teamKey === "a") setTeamA((team) => ({ ...team, allInProtected: true }));
        else setTeamB((team) => ({ ...team, allInProtected: true }));
      } else {
        const delta = outcome.kind === "add" ? outcome.value : -outcome.value;
        if (teamKey === "a") setTeamA((team) => ({ ...team, score: Math.max(0, team.score + delta) }));
        else setTeamB((team) => ({ ...team, score: Math.max(0, team.score + delta) }));
      }
      setOpenedBoxes((value) => [...value, boxIndex]);
      setMiniMessage(`${teamKey === "a" ? teamA.name : teamB.name}: ${outcome.label}`);
      setBoxOpening(false);
      setMiniGame(teamKey === "a" ? "boxesB" : "miniResult");
    }, 900);
  }

  function chooseScrambleBuzzer(teamKey: TeamKey) { setScrambleTeam(teamKey); setMiniGame("scrambleAnswer"); }
  function answerScramble(option: string) {
    if (!scrambleTeam) return;
    const correct = option === scramble.answer;
    if (correct) {
      if (scrambleTeam === "a") setTeamA((team) => ({ ...team, score: team.score + 250 }));
      else setTeamB((team) => ({ ...team, score: team.score + 250 }));
    } else {
      const opponent = scrambleTeam === "a" ? "b" : "a";
      if (opponent === "a") setTeamA((team) => ({ ...team, score: team.score + 150 }));
      else setTeamB((team) => ({ ...team, score: team.score + 150 }));
    }
    setMiniMessage(correct ? `إجابة صحيحة! ${scrambleTeam === "a" ? teamA.name : teamB.name} ربح 250 نقطة.` : `إجابة خاطئة! الفريق المنافس ربح 150 نقطة. الكلمة هي: ${scramble.answer}`);
    setMiniGame("miniResult");
  }

  function finishMiniGame() {
    const nextIndex = pendingNextIndex; setMiniGame("none"); setPendingNextIndex(null); setMiniMessage(""); setBoxOpening(false);
    if (nextIndex !== null) prepareNextQuestion(nextIndex);
  }

  function continueLevel() { setPhase("betting"); setTimeLeft(questionTime); }
  function resetGame() { setScreen("home"); setQuestions([]); setQuestionIndex(0); setNotice(""); setForcedWinner(null); setResultReason(""); setMiniGame("none"); }

  function teamResult(team: Team) {
    if (!currentQuestion) return "";
    return team.answer === currentQuestion.correctAnswer ? `+${team.bet}` : `-${team.bet}`;
  }

  if (screen === "admin") return <AdminPanel categories={categories} onBack={() => setScreen("home")} onChanged={loadCategories} />;

  if (screen === "setup") return (
    <main className="page setup-page"><section className="setup-card wide-setup-card">
      <span className="eyebrow">بطولة Quizora</span><h1>30 سؤالًا بثلاثة مستويات</h1>
      <p className="muted">10 سهلة، 10 متوسطة، ثم 10 صعبة، وبينها ثلاث ميني جيم ترفع الحماس وتغيّر النتيجة.</p>
      {notice && <div className="notice-box">{notice}</div>}
      <div className="team-name-grid">
        <label className="team-name-box team-a-box"><span>اسم الفريق الأول</span><input value={teamAName} onChange={(e) => setTeamAName(e.target.value)} /></label>
        <label className="team-name-box team-b-box"><span>اسم الفريق الثاني</span><input value={teamBName} onChange={(e) => setTeamBName(e.target.value)} /></label>
      </div>
      <div className="settings-grid championship-settings">
        <div className="setting-panel"><h3>نظام الجولة</h3><div className="level-summary"><span>🟢 10 سهلة</span><span>🟡 10 متوسطة</span><span>🔴 10 صعبة</span></div></div>
        <OptionGroup title="وقت السؤال" values={TIME_OPTIONS} value={questionTime} setValue={setQuestionTime} suffix=" ثانية" />
      </div>
      <div className="mini-roadmap"><span>بعد 10: ✊ صح أو خطأ</span><span>بعد 15: 🎁 صندوق الحظ</span><span>بعد 20: 🔤 الكلمة المبعثرة</span></div><div className="all-in-info"><Bomb size={24}/><div><strong>All In</strong><p>تُفتح بعد السؤال 28 لكل فريق مرة واحدة: صح = مضاعفة الرصيد، خطأ = صفر وخسارة فورية.</p></div></div>
      <div className="setup-actions"><button className="primary-button" onClick={startGame} disabled={loading}><Play size={20} fill="currentColor" />{loading ? "جاري خلط الأسئلة..." : "ابدأ البطولة"}</button><button className="secondary-button" onClick={() => setScreen("home")}>رجوع</button></div>
    </section></main>
  );

  if (screen === "game" && miniGame !== "none") {
    const miniTitle = miniGame === "transitionRps" || miniGame === "rpsWinner" || miniGame === "trueFalse" ? "ميني جيم: صح أو خطأ" : miniGame === "transitionBoxes" || miniGame.startsWith("boxes") ? "صندوق الحظ" : miniGame === "transitionScramble" || miniGame.startsWith("scramble") ? "ميني جيم: الكلمة المبعثرة" : "نتيجة الميني جيم";
    return <main className="page mini-game-page"><section className="mini-game-card"><div className="mini-intro"><span className="mini-badge">🎮 توقف البطولة</span><h1>{miniTitle}</h1><p>{miniMessage || "استعدوا… الميني جيم بدأت!"}</p></div>
      {miniGame === "transitionRps" && <MiniTransition icon="⚡" title="استعدوا لتحدي السرعة" text="أولًا: العبوا حجرة، ورقة، مقص بينكم في الحقيقة. الفائز وحده يخوض 5 أسئلة صح أو خطأ خلال 15 ثانية." onContinue={()=>setMiniGame("rpsWinner")} />}
      {miniGame === "rpsWinner" && <div className="rps-stage"><div className="real-rps-icons">✊ <span>•</span> ✋ <span>•</span> ✌️</div><h2>العبوا حجرة، ورقة، مقص الآن!</h2><p>بعد أن تحسموا المواجهة بينكم، اختاروا الفريق الفائز من الأسفل.</p><div className="winner-pick-grid"><button className="team-a-box" onClick={()=>chooseRpsWinner("a")}>فاز {teamA.name}</button><button className="team-b-box" onClick={()=>chooseRpsWinner("b")}>فاز {teamB.name}</button></div></div>}
      {miniGame === "trueFalse" && miniTeam && trueFalseQuestions[trueFalseIndex] && <div className="tf-stage"><div className={`tf-timer ${trueFalseTimeLeft <= 5 ? "danger" : ""}`}>{trueFalseTimeLeft}</div><div className="mini-progress">السؤال {trueFalseIndex+1} من {trueFalseQuestions.length}</div><h2>{trueFalseQuestions[trueFalseIndex].text}</h2><p>{miniTeam === "a" ? teamA.name : teamB.name} يلعب — 5 أسئلة في 15 ثانية، وكل إجابة صحيحة = 75 نقطة</p><div className="tf-buttons"><button onClick={()=>answerTrueFalse(true)}>✅ صح</button><button onClick={()=>answerTrueFalse(false)}>❌ خطأ</button></div></div>}
      {miniGame === "transitionBoxes" && <MiniTransition icon="🎁" title="حان وقت صندوق الحظ" text="أمامكم خمسة صناديق. أماكن الجوائز تتغير عشوائيًا في كل مباراة، ولكل فريق اختيار واحد فقط." onContinue={()=>setMiniGame("boxesA")} />}
      {(miniGame === "boxesA" || miniGame === "boxesB") && <div className="luck-box-stage"><h2>اختيار {miniGame === "boxesA" ? teamA.name : teamB.name}</h2><p>اختر صندوقًا واحدًا… ولا أحد يعرف ماذا بداخله.</p><div className="luck-box-grid">{luckBoxes.map((outcome,index)=><button key={index} className={`luck-box ${openedBoxes.includes(index)?"opened":""}`} disabled={boxOpening||openedBoxes.includes(index)} onClick={()=>openLuckBox(miniGame === "boxesA" ? "a" : "b",index)}><Gift size={42}/><span>الصندوق {index+1}</span>{openedBoxes.includes(index)&&<strong>{outcome.label}</strong>}</button>)}</div></div>}
      {miniGame === "transitionScramble" && <MiniTransition icon="🔤" title="الكلمة المبعثرة قادمة" text="أول فريق يعرف الكلمة يضغط اسمه، ثم يختار الإجابة. ركّزوا… السرعة هنا تساوي نقاطًا." onContinue={()=>setMiniGame("scrambleBuzzer")} />}
      {miniGame === "scrambleBuzzer" && <div className="scramble-stage"><p>أول فريق يعرف الحل يضغط اسمه.</p><div className="scrambled-word">{scramble.scrambled}</div><div className="buzzer-grid"><button className="team-a-box" onClick={()=>chooseScrambleBuzzer("a")}>{teamA.name}</button><button className="team-b-box" onClick={()=>chooseScrambleBuzzer("b")}>{teamB.name}</button></div><small>الصحيح +250 نقطة، والخطأ يمنح المنافس +150 نقطة.</small></div>}
      {miniGame === "scrambleAnswer" && scrambleTeam && <div className="scramble-stage"><h2>دور {scrambleTeam === "a" ? teamA.name : teamB.name}</h2><div className="scrambled-word">{scramble.scrambled}</div><div className="scramble-options">{scramble.options.map(option=><button key={option} onClick={()=>answerScramble(option)}>{option}</button>)}</div></div>}
      {miniGame === "miniResult" && <div className="mini-result"><div className="mini-trophy">🏆</div><h2>{miniMessage}</h2><div className="mini-scores"><span>{teamA.name}: <b>{teamA.score}</b></span><span>{teamB.name}: <b>{teamB.score}</b></span></div><button className="primary-button" onClick={finishMiniGame}>العودة إلى البطولة</button></div>}
    </section></main>;
  }

  if (screen === "game" && currentQuestion) {
    if (phase === "levelTransition") return (
      <main className={`page level-transition level-${transitionLevel}`}><section className="level-transition-card">
        <Sparkles size={54}/><span className="eyebrow">تم اجتياز المستوى</span>
        <h1>{transitionLevel === "medium" ? "انتقلنا إلى المستوى المتوسط" : "انتقلنا إلى المستوى الصعب"}</h1>
        <p>{transitionLevel === "medium" ? "الأسئلة أصبحت أكثر تحديًا. شدّوا الهمة!" : "المرحلة الأخيرة بدأت… كل نقطة قد تغيّر الفائز."}</p>
        <button className="primary-button" onClick={continueLevel}><Zap size={20}/>ابدأ المستوى {difficultyLabel(transitionLevel)}</button>
      </section></main>
    );

    return <main className="page game-page"><div className="game-shell">
      <header className="game-header"><button className="text-button" onClick={resetGame}>إنهاء المباراة</button><div><span className="eyebrow">{selectedCategoryData?.emoji ?? "🎯"} بطولة Quizora</span><h1>{phase.startsWith("allIn") ? "سؤال الـ BOOM" : `السؤال ${questionIndex + 1} من 30`}</h1></div><div className={`round-label difficulty-${currentLevel}`}>{difficultyLabel(currentLevel)}</div></header>
      <div className="team-scoreboard">
        <article className={`score-team team-a-score ${phase === "teamAAnswer" || (allInTeam === "a" && phase === "allInAnswer") ? "active-team" : ""}`}><span>{teamA.name}</span><strong>{teamA.score}</strong><small>{teamA.allInProtected ? "🛡️ حماية All In" : teamA.allInUsed ? "All In استُخدمت" : allInUnlocked ? "All In جاهزة" : "All In مقفلة"}</small></article>
        <div className="versus">VS</div>
        <article className={`score-team team-b-score ${phase === "teamBAnswer" || (allInTeam === "b" && phase === "allInAnswer") ? "active-team" : ""}`}><span>{teamB.name}</span><strong>{teamB.score}</strong><small>{teamB.allInProtected ? "🛡️ حماية All In" : teamB.allInUsed ? "All In استُخدمت" : allInUnlocked ? "All In جاهزة" : "All In مقفلة"}</small></article>
      </div>
      <div className="progress-track"><div className="progress-bar" style={{ width: `${progress}%` }} /></div>

      {phase === "betting" && <section className="question-card betting-card"><span className="eyebrow">مرحلة الرهان</span><h2>حددوا رهانات السؤال رقم {questionIndex + 1}</h2>
        {allInUnlocked && <div className="all-in-actions"><AllInButton team={teamA} teamKey="a" onActivate={activateAllIn}/><AllInButton team={teamB} teamKey="b" onActivate={activateAllIn}/></div>}
        {!allInUnlocked && <div className="locked-all-in"><Lock size={18}/>تُفتح خاصية All In بعد إنهاء السؤال 28.</div>}
        <div className="bets-grid"><BetSelector team={teamA} setTeam={setTeamA} variant="a"/><BetSelector team={teamB} setTeam={setTeamB} variant="b"/></div>
        <button className="primary-button centered-button" onClick={confirmBets}>تثبيت الرهانات وعرض السؤال</button></section>}

      {(phase === "teamAAnswer" || phase === "teamBAnswer" || phase === "allInAnswer") && activeQuestion && <section className={`question-card ${phase === "allInAnswer" ? "boom-card" : ""}`}>
        <div className={`timer ${timeLeft <= 5 ? "timer-danger" : ""}`}>{timeLeft}</div>
        {phase === "allInAnswer" ? <><div className="boom-title"><Bomb size={34}/> ALL IN — سؤال الـ BOOM</div><p className="boom-warning">{activeTeam.name}: الصحيح يضاعف رصيدكم، والخطأ يصفره وينهي المباراة.</p></> : <div className="turn-banner">دور <strong>{activeTeam.name}</strong> — الرهان: <strong>{activeTeam.bet}</strong></div>}
        <h2>{activeQuestion.text}</h2><div className="answers-grid">{activeQuestion.options.map((option,index)=><button key={index} className="answer-button" onClick={()=>submitAnswer(index)}><span>{["أ","ب","ج","د"][index]}</span>{option}</button>)}</div>
        {phase !== "allInAnswer" && <p className="privacy-note">بعد الإجابة، مرّر الجهاز للفريق الآخر دون كشف الاختيار.</p>}
      </section>}

      {phase === "reveal" && <section className="question-card reveal-card"><span className="eyebrow">النتيجة</span><h2>{currentQuestion.text}</h2><div className="correct-answer-box">الإجابة الصحيحة: <strong>{currentQuestion.options[currentQuestion.correctAnswer]}</strong></div><div className="round-results">{[teamA,teamB].map((team,index)=><article key={index} className={`round-result ${index===0?"team-a-box":"team-b-box"}`}><h3>{team.name}</h3><p>{team.answer === -1 ? "انتهى الوقت" : `اختار: ${currentQuestion.options[team.answer ?? 0]}`}</p><strong className={team.answer===currentQuestion.correctAnswer?"gain":"loss"}>{teamResult(team)} نقطة</strong></article>)}</div><button className="primary-button centered-button" onClick={nextQuestion}>{questionIndex===29?"عرض النتيجة النهائية":"السؤال التالي"}</button></section>}

      {phase === "allInReveal" && allInQuestion && allInTeam && <section className="question-card reveal-card boom-reveal"><Bomb size={46}/><span className="eyebrow">نتيجة سؤال الـ BOOM</span><h2>{allInQuestion.text}</h2><div className="correct-answer-box">الإجابة الصحيحة: <strong>{allInQuestion.options[allInQuestion.correctAnswer]}</strong></div><h3 className={allInAnswer===allInQuestion.correctAnswer?"gain":"loss"}>{allInAnswer===allInQuestion.correctAnswer ? `إجابة صحيحة! تضاعف رصيد ${allInTeam==="a"?teamA.name:teamB.name}.` : `إجابة خاطئة! أصبح رصيد ${allInTeam==="a"?teamA.name:teamB.name} صفرًا.`}</h3><button className="primary-button centered-button" onClick={continueAfterAllIn}>{forcedWinner?"إنهاء المباراة":"العودة إلى السؤال الحالي"}</button></section>}
    </div></main>;
  }

  if (screen === "result") {
    const winner = forcedWinner ? (forcedWinner === "a" ? teamA : teamB) : teamA.score === teamB.score ? null : teamA.score > teamB.score ? teamA : teamB;
    const loser = winner ? (winner === teamA ? teamB : teamA) : null;
    const scoreGap = winner && loser ? winner.score - loser.score : 0;
    const victoryLine = forcedWinner ? "حسمها بقرار All In جريء!" : scoreGap >= 1000 ? "فوز ساحق وسيطرة كاملة!" : scoreGap >= 400 ? "انتصار قوي ومستحق!" : "مباراة نارية حُسمت في اللحظات الأخيرة!";
    return <main className="page result-page victory-page">
      <div className="confetti" aria-hidden="true">{Array.from({length:36},(_,index)=><i key={index} style={{"--i":index} as React.CSSProperties}/>)}</div>
      <section className="result-card teams-result-card victory-card"><div className="winner-rays" aria-hidden="true"/><div className="winner-crown"><Crown size={58}/></div><span className="eyebrow"><PartyPopper size={18}/> انتهت البطولة</span><h1>{winner ? winner.name : "تعادل أسطوري!"}</h1><h2 className="victory-line">{winner ? victoryLine : "لا أحد تنازل عن القمة."}</h2>{resultReason&&<div className="boom-result-reason">{resultReason}</div>}{winner && <div className="champion-badge"><Medal size={22}/> بطل Quizora</div>}<div className="final-scores dramatic-scores"><div className={`${winner===teamA?"winner-score":""} team-a-box`}><span>{teamA.name}</span><strong>{teamA.score}</strong>{winner===teamA&&<small>الفائز</small>}</div><div className={`${winner===teamB?"winner-score":""} team-b-box`}><span>{teamB.name}</span><strong>{teamB.score}</strong>{winner===teamB&&<small>الفائز</small>}</div></div>{winner && <p className="score-gap">فارق النقاط: <strong>{scoreGap}</strong></p>}<button className="primary-button celebration-button" onClick={startGame}><RotateCcw size={20}/>إعادة التحدي</button><button className="secondary-button" onClick={resetGame}>العودة للرئيسية</button></section>
    </main>;
  }

  return <main className="page luxury-home">
    {introVisible && <div className="quizora-intro" aria-label="Quizora intro"><div className="intro-stage"><div className="intro-brain"><Brain size={150} strokeWidth={1.35}/></div><div className="intro-word">QUIZORA</div><div className="intro-shine"/></div></div>}
    {!introVisible && <div className="corner-brain" aria-hidden="true"><Brain size={54} strokeWidth={1.35}/></div>}
    <nav className="navbar"><a className="brand" href="#"><span className="brand-mark"><Brain size={24}/></span>QUIZORA</a><div className="nav-actions"><button className="ghost-button" onClick={()=>setScreen("admin")}><Settings size={17}/>لوحة التحكم</button></div></nav>
    <section className="hero"><div className="hero-copy"><span className="badge">بطولة من 30 سؤالًا</span><h1>المعرفة تدخل الحلبة.</h1><p>ثلاثة مستويات، ميني جيم، صندوق حظ، وقرار All In قد يقلب النتيجة في ثانية واحدة.</p><div className="hero-actions"><button className="primary-button" onClick={()=>setScreen("setup")}><Play size={20} fill="currentColor"/>ابدأ البطولة</button><button className="secondary-button" onClick={()=>setScreen("admin")}><Plus size={20}/>إدارة الأسئلة</button></div><div className="stats"><div><strong>30</strong><span>سؤالًا</span></div><div><strong>3</strong><span>مستويات</span></div><div><strong>1×</strong><span>All In لكل فريق</span></div></div></div><div className="hero-visual"><div className="gold-orbit orbit-one"/><div className="gold-orbit orbit-two"/><div className="floating-card card-one">10 سهلة • 10 متوسطة • 10 صعبة</div><div className="floating-card card-two">ALL IN</div><div className="quiz-preview versus-preview"><span className="preview-label">THE FINAL STAGE</span><h3>السؤال 29 من 30</h3><div className="mini-team-row"><span>الفريق الذهبي</span><strong>1800</strong></div><div className="versus-mini">VS</div><div className="mini-team-row"><span>الفريق الأسود</span><strong>1450</strong></div></div></div></section>

    <section className="team-divider-section"><div className="section-heading"><span className="eyebrow">TEAM RANDOMIZER</span><h2>قسّم اللاعبين بضغطة واحدة</h2><p>اكتب الأسماء، اسمًا في كل سطر أو افصل بينها بفاصلة. كل ضغطة تعطي تقسيمة جديدة.</p></div><div className="team-divider-card"><div className="names-entry"><label>أسماء اللاعبين</label><textarea value={playerNames} onChange={(event)=>setPlayerNames(event.target.value)} placeholder={'أحمد\nليان\nعمر\nسارة'} rows={7}/><button className="primary-button divider-button" onClick={dividePlayers}><Sparkles size={19}/>قسّم الفرق عشوائيًا</button></div><div className="divider-results">{dividedTeams ? <><div className="generated-team gold-team"><span>الفريق الذهبي</span>{dividedTeams.a.map((name,index)=><div key={`a-${index}`}><strong>{index+1}</strong>{name}</div>)}</div><div className="divider-vs">VS</div><div className="generated-team dark-team"><span>الفريق الأسود</span>{dividedTeams.b.map((name,index)=><div key={`b-${index}`}><strong>{index+1}</strong>{name}</div>)}</div></> : <div className="divider-placeholder"><Brain size={72}/><strong>جاهز للقرعة</strong><span>أدخل الأسماء ودع Quizora تختار المواجهة.</span></div>}</div></div></section>

    <section className="categories-section"><div className="section-heading"><span className="eyebrow">مصدر الأسئلة</span><h2>اختر بنك الأسئلة</h2><p>اختر فئة محددة، وسيكمل النظام النقص من بقية الفئات لضمان 10 أسئلة من كل مستوى.</p>{notice&&<div className="notice-box">{notice}</div>}</div><div className="categories-grid"><button className={`category-card ${selectedCategory==="all"?"selected":""}`} onClick={()=>setSelectedCategory("all")}><span className="category-emoji">🎯</span><h3>كل الفئات</h3><p>بطولة متنوعة من بنك الأسئلة الكامل</p></button>{categories.map(category=><button key={category.id} className={`category-card ${selectedCategory===category.id?"selected":""}`} onClick={()=>setSelectedCategory(category.id)}><span className="category-emoji">{category.emoji}</span><h3>{category.name}</h3><p>{category.description}</p><small>{category.questionCount??0} سؤال</small></button>)}</div><button className="primary-button large-start" onClick={()=>setScreen("setup")}><Shield size={20}/>جهّز الفريقين</button></section>
    <footer><a className="brand" href="#"><span className="brand-mark"><Brain size={20}/></span>QUIZORA</a><p>المعرفة بنكهة المنافسة.</p></footer>
  </main>;
}

function difficultyLabel(value: Difficulty) { return value === "easy" ? "السهل" : value === "medium" ? "المتوسط" : "الصعب"; }
function OptionGroup({title,values,value,setValue,suffix}:{title:string;values:number[];value:number;setValue:(value:number)=>void;suffix:string}) { return <div className="setting-panel"><h3>{title}</h3><div className="segmented-options">{values.map(item=><button key={item} className={value===item?"selected-option":""} onClick={()=>setValue(item)}>{item}{suffix}</button>)}</div></div>; }
function BetSelector({team,setTeam,variant}:{team:Team;setTeam:React.Dispatch<React.SetStateAction<Team>>;variant:"a"|"b"}) { return <article className={`bet-panel team-${variant}-box`}><h3>{team.name}</h3><p>الرصيد: <strong>{team.score}</strong></p><div className="bet-options">{BET_OPTIONS.map(amount=><button key={amount} disabled={amount>team.score} className={team.bet===amount?"selected-bet":""} onClick={()=>setTeam(value=>({...value,bet:amount}))}>{amount}</button>)}</div><label className="custom-bet">رهان مخصص<input type="number" min="1" max={team.score} value={team.bet} onChange={event=>setTeam(value=>({...value,bet:Math.max(1,Math.min(Number(event.target.value)||1,value.score))}))}/></label></article>; }
function AllInButton({team,teamKey,onActivate}:{team:Team;teamKey:TeamKey;onActivate:(key:TeamKey)=>void}) { return <button className="all-in-button" disabled={team.allInUsed||team.score<=0} onClick={()=>onActivate(teamKey)}><Bomb size={22}/><span><strong>{team.name}</strong><small>{team.allInUsed?"تم استخدامها":"تفعيل ALL IN"}</small></span></button>; }

function MiniTransition({ icon, title, text, onContinue }: { icon: string; title: string; text: string; onContinue: () => void }) {
  return <div className="cinematic-transition"><div className="transition-orbit"/><div className="transition-icon">{icon}</div><span className="transition-kicker">توقّفوا… مفاجأة جديدة</span><h2>{title}</h2><p>{text}</p><button className="primary-button" onClick={onContinue}>ابدأ الميني جيم</button></div>;
}

function AdminPanel({categories,onBack,onChanged}:{categories:Category[];onBack:()=>void;onChanged:()=>Promise<void>}) {
  const [tab,setTab]=useState<"questions"|"add"|"category">("questions");
  const [filter,setFilter]=useState<"easy"|"medium"|"hard"|"boom"|"truefalse">("easy");
  const [message,setMessage]=useState("");
  const [adminQuestions,setAdminQuestions]=useState<Question[]>([]);
  const [editingId,setEditingId]=useState<number|null>(null);
  const [categoryForm,setCategoryForm]=useState({id:"",name:"",emoji:"❓",description:""});
  const emptyForm={category:categories[0]?.id??"general",difficulty:"easy" as Difficulty,kind:"normal" as QuestionKind,text:"",options:["","","",""],correctAnswer:0};
  const [questionForm,setQuestionForm]=useState(emptyForm);
  async function loadQuestions(){const response=await fetch(apiUrl("/api/admin/questions"));const data=await response.json();if(response.ok)setAdminQuestions(data)}
  useEffect(()=>{loadQuestions().catch(()=>setMessage("تعذر تحميل الأسئلة."))},[]);
  useEffect(()=>{if(!questionForm.category&&categories[0])setQuestionForm(v=>({...v,category:categories[0].id}))},[categories]);
  async function request(url:string,method:string,body?:unknown){setMessage("");const response=await fetch(apiUrl(url),{method,headers:body?{"Content-Type":"application/json"}:undefined,body:body?JSON.stringify(body):undefined});if(response.status===204)return null;const data=await response.json();if(!response.ok)throw new Error(data.message||"تعذر تنفيذ العملية");return data;}
  async function addCategory(e:React.FormEvent){e.preventDefault();try{await request("/api/admin/categories","POST",categoryForm);setCategoryForm({id:"",name:"",emoji:"❓",description:""});await onChanged();setMessage("تمت إضافة الفئة بنجاح.")}catch(error){setMessage(error instanceof Error?error.message:"تعذر الحفظ")}}
  function normalizedPayload(){const optionCount=questionForm.kind==="truefalse"?2:4;return {...questionForm,options:questionForm.kind==="truefalse"?["صح","خطأ"]:questionForm.options.slice(0,optionCount),correctAnswer:questionForm.kind==="truefalse"?Math.min(questionForm.correctAnswer,1):questionForm.correctAnswer};}
  async function saveQuestion(e:React.FormEvent){e.preventDefault();try{await request(editingId?`/api/admin/questions/${editingId}`:"/api/admin/questions",editingId?"PUT":"POST",normalizedPayload());setQuestionForm(emptyForm);setEditingId(null);await Promise.all([onChanged(),loadQuestions()]);setMessage(editingId?"تم تعديل السؤال.":"تمت إضافة السؤال بنجاح.");setTab("questions")}catch(error){setMessage(error instanceof Error?error.message:"تعذر الحفظ")}}
  async function deleteQuestion(id:number){if(!window.confirm("هل أنت متأكد من حذف هذا السؤال؟"))return;try{await request(`/api/admin/questions/${id}`,"DELETE");await Promise.all([onChanged(),loadQuestions()]);setMessage("تم حذف السؤال.")}catch(error){setMessage(error instanceof Error?error.message:"تعذر الحذف")}}
  function editQuestion(q:Question){setEditingId(q.id);setQuestionForm({category:q.category,difficulty:q.difficulty,kind:q.kind??"normal",text:q.text,options:[...q.options,"",""].slice(0,4),correctAnswer:q.correctAnswer});setTab("add");}
  const visibleQuestions=adminQuestions.filter(question=>filter==="boom"?question.kind==="boom":filter==="truefalse"?question.kind==="truefalse":(question.kind??"normal")==="normal"&&question.difficulty===filter);
  const count=(f:typeof filter)=>adminQuestions.filter(q=>f==="boom"?q.kind==="boom":f==="truefalse"?q.kind==="truefalse":(q.kind??"normal")==="normal"&&q.difficulty===f).length;
  const optionCount=questionForm.kind==="truefalse"?2:4;
  return <main className="page admin-page"><section className="admin-shell"><header className="admin-header"><div><span className="eyebrow">صلاحيات كاملة</span><h1>إدارة محتوى Quizora</h1></div><button className="secondary-button" onClick={onBack}>العودة للعبة</button></header><div className="admin-tabs"><button className={tab==="questions"?"active-tab":""} onClick={()=>setTab("questions")}>بنك الأسئلة</button><button className={tab==="add"?"active-tab":""} onClick={()=>{setEditingId(null);setQuestionForm(emptyForm);setTab("add")}}>إضافة سؤال</button><button className={tab==="category"?"active-tab":""} onClick={()=>setTab("category")}>إضافة فئة</button></div>{message&&<div className="notice-box">{message}</div>}
  {tab==="questions"&&<><div className="question-filter-tabs"><button onClick={()=>setFilter("easy")}>سهل <b>{count("easy")}</b></button><button onClick={()=>setFilter("medium")}>متوسط <b>{count("medium")}</b></button><button onClick={()=>setFilter("hard")}>صعب <b>{count("hard")}</b></button><button onClick={()=>setFilter("boom")}><Bomb size={16}/> BOOM <b>{count("boom")}</b></button><button onClick={()=>setFilter("truefalse")}>صح/خطأ <b>{count("truefalse")}</b></button></div><div className="question-bank-list">{visibleQuestions.length?visibleQuestions.map((question,index)=><article className={`bank-question bank-${filter}`} key={question.id}><div><span>#{index+1}</span><small>{categories.find(c=>c.id===question.category)?.name??question.category}</small></div><h3>{question.text}</h3><p>الإجابة الصحيحة: <strong>{question.options[question.correctAnswer]}</strong></p><div className="admin-question-actions"><button onClick={()=>editQuestion(question)}><Pencil size={16}/> تعديل</button><button className="danger-action" onClick={()=>deleteQuestion(question.id)}><Trash2 size={16}/> حذف</button></div></article>):<div className="empty-bank">لا توجد أسئلة في هذا التصنيف بعد.</div>}</div></>}
  {tab==="category"&&<form className="admin-form" onSubmit={addCategory}><label>معرّف الفئة بالإنجليزية<input required value={categoryForm.id} onChange={e=>setCategoryForm({...categoryForm,id:e.target.value})}/></label><label>اسم الفئة بالعربية<input required value={categoryForm.name} onChange={e=>setCategoryForm({...categoryForm,name:e.target.value})}/></label><label>الرمز التعبيري<input value={categoryForm.emoji} onChange={e=>setCategoryForm({...categoryForm,emoji:e.target.value})}/></label><label className="full-field">الوصف<input value={categoryForm.description} onChange={e=>setCategoryForm({...categoryForm,description:e.target.value})}/></label><button className="primary-button full-field" type="submit"><Plus size={20}/>حفظ الفئة</button></form>}
  {tab==="add"&&<form className="admin-form" onSubmit={saveQuestion}><label>نوع السؤال<select value={questionForm.kind} onChange={e=>{const kind=e.target.value as QuestionKind;setQuestionForm({...questionForm,kind,difficulty:kind==="normal"?questionForm.difficulty:"hard",correctAnswer:0})}}><option value="normal">سؤال بطولة عادي</option><option value="boom">سؤال BOOM</option><option value="truefalse">سؤال صح أو خطأ للميني جيم</option></select></label><label>الفئة<select value={questionForm.category} onChange={e=>setQuestionForm({...questionForm,category:e.target.value})}>{categories.map(c=><option value={c.id} key={c.id}>{c.emoji} {c.name}</option>)}</select></label>{questionForm.kind==="normal"&&<label className="full-field difficulty-choice"><span>المستوى</span><div className="difficulty-pills">{(["easy","medium","hard"] as Difficulty[]).map(d=><button type="button" key={d} className={questionForm.difficulty===d?"picked":""} onClick={()=>setQuestionForm({...questionForm,difficulty:d})}>{d==="easy"?"سهل":d==="medium"?"متوسط":"صعب"}</button>)}</div></label>}<label className="full-field">{questionForm.kind==="truefalse"?"عبارة الصح أو الخطأ":"نص السؤال"}<textarea required rows={3} value={questionForm.text} onChange={e=>setQuestionForm({...questionForm,text:e.target.value})}/></label>{questionForm.kind==="truefalse"?<label className="full-field difficulty-choice"><span>الإجابة الصحيحة</span><div className="difficulty-pills"><button type="button" className={questionForm.correctAnswer===0?"picked":""} onClick={()=>setQuestionForm({...questionForm,correctAnswer:0})}>صح</button><button type="button" className={questionForm.correctAnswer===1?"picked":""} onClick={()=>setQuestionForm({...questionForm,correctAnswer:1})}>خطأ</button></div></label>:questionForm.options.slice(0,optionCount).map((option,index)=><label key={index}>الإجابة {index+1}<div className="answer-admin-row"><input required value={option} onChange={e=>{const options=[...questionForm.options];options[index]=e.target.value;setQuestionForm({...questionForm,options})}}/><input type="radio" checked={questionForm.correctAnswer===index} onChange={()=>setQuestionForm({...questionForm,correctAnswer:index})}/></div></label>)}<button className="primary-button full-field" type="submit">{editingId?<><Save size={20}/>حفظ التعديل</>:<><Plus size={20}/>حفظ السؤال</>}</button>{editingId&&<button className="secondary-button full-field" type="button" onClick={()=>{setEditingId(null);setQuestionForm(emptyForm)}}><X size={18}/>إلغاء التعديل</button>}</form>}
  </section></main>;
}
