export type Question = {
  id: number;
  category: string;
  text: string;
  options: string[];
  correctAnswer: number;
};

export const questions: Question[] = [
  { id: 1, category: "general", text: "ما عاصمة اليابان؟", options: ["أوساكا", "طوكيو", "كيوتو", "ناغويا"], correctAnswer: 1 },
  { id: 2, category: "general", text: "كم عدد قارات العالم؟", options: ["5", "6", "7", "8"], correctAnswer: 2 },
  { id: 3, category: "general", text: "أي محيط هو الأكبر مساحةً؟", options: ["الأطلسي", "الهندي", "الهادئ", "المتجمد الشمالي"], correctAnswer: 2 },
  { id: 4, category: "general", text: "ما اللغة الأكثر تحدثًا كلغة أم؟", options: ["الإنجليزية", "الإسبانية", "العربية", "الصينية المندرينية"], correctAnswer: 3 },
  { id: 5, category: "general", text: "في أي قارة تقع دولة البرازيل؟", options: ["أفريقيا", "أمريكا الجنوبية", "آسيا", "أوروبا"], correctAnswer: 1 },

  { id: 6, category: "sports", text: "كم لاعبًا يبدأ في فريق كرة القدم داخل الملعب؟", options: ["9", "10", "11", "12"], correctAnswer: 2 },
  { id: 7, category: "sports", text: "في أي رياضة يُستخدم مصطلح الضربة الساحقة؟", options: ["التنس", "السباحة", "الجولف", "الملاكمة"], correctAnswer: 0 },
  { id: 8, category: "sports", text: "ما مدة مباراة كرة القدم الأصلية دون وقت إضافي؟", options: ["60 دقيقة", "80 دقيقة", "90 دقيقة", "100 دقيقة"], correctAnswer: 2 },
  { id: 9, category: "sports", text: "كم حلقة في شعار الألعاب الأولمبية؟", options: ["4", "5", "6", "7"], correctAnswer: 1 },
  { id: 10, category: "sports", text: "أي رياضة تُلعب بكرة برتقالية وسلة؟", options: ["الطائرة", "السلة", "اليد", "البيسبول"], correctAnswer: 1 },

  { id: 11, category: "movies", text: "ما اسم المدرسة في سلسلة هاري بوتر؟", options: ["هوغوورتس", "نارنيا", "موردور", "غوثام"], correctAnswer: 0 },
  { id: 12, category: "movies", text: "أي بطل خارق يُعرف بفارس الظلام؟", options: ["سوبرمان", "باتمان", "سبايدرمان", "ثور"], correctAnswer: 1 },
  { id: 13, category: "movies", text: "ما نوع فيلم Toy Story؟", options: ["رعب", "وثائقي", "رسوم متحركة", "حربي"], correctAnswer: 2 },
  { id: 14, category: "movies", text: "في أي مدينة خيالية يعيش باتمان؟", options: ["متروبوليس", "غوثام", "واكاندا", "ستار سيتي"], correctAnswer: 1 },
  { id: 15, category: "movies", text: "من هو صديق شريك في فيلم Shrek؟", options: ["حمار", "حصان", "أسد", "فأر"], correctAnswer: 0 },

  { id: 16, category: "science", text: "ما أكبر كوكب في المجموعة الشمسية؟", options: ["الأرض", "المريخ", "المشتري", "زحل"], correctAnswer: 2 },
  { id: 17, category: "science", text: "ما الغاز الذي نتنفسه ويحتاجه الجسم؟", options: ["النيتروجين", "الأكسجين", "الهيدروجين", "الهيليوم"], correctAnswer: 1 },
  { id: 18, category: "science", text: "كم عدد عظام جسم الإنسان البالغ تقريبًا؟", options: ["106", "206", "306", "406"], correctAnswer: 1 },
  { id: 19, category: "science", text: "ما أقرب كوكب إلى الشمس؟", options: ["عطارد", "الزهرة", "الأرض", "المريخ"], correctAnswer: 0 },
  { id: 20, category: "science", text: "ما وحدة قياس القوة؟", options: ["واط", "فولت", "نيوتن", "أمبير"], correctAnswer: 2 },

  { id: 21, category: "history", text: "أين بُنيت الأهرامات الشهيرة؟", options: ["العراق", "مصر", "الأردن", "اليونان"], correctAnswer: 1 },
  { id: 22, category: "history", text: "أي حضارة بنت مدينة البتراء؟", options: ["الرومان", "الأنباط", "الفراعنة", "الفايكنغ"], correctAnswer: 1 },
  { id: 23, category: "history", text: "من اخترع الطباعة بالحروف المتحركة في أوروبا؟", options: ["نيوتن", "غوتنبرغ", "إديسون", "غاليليو"], correctAnswer: 1 },
  { id: 24, category: "history", text: "في أي بلد يوجد سور الصين العظيم؟", options: ["اليابان", "كوريا", "الصين", "الهند"], correctAnswer: 2 },
  { id: 25, category: "history", text: "ما اسم المدينة الرومانية التي غطاها بركان فيزوف؟", options: ["روما", "بومبي", "أثينا", "قرطاج"], correctAnswer: 1 },

  { id: 26, category: "technology", text: "ماذا تعني HTML؟", options: ["لغة ترميز النص التشعبي", "لغة إدارة الخوادم", "نظام قواعد بيانات", "بروتوكول بريد"], correctAnswer: 0 },
  { id: 27, category: "technology", text: "أي شركة طورت نظام Android؟", options: ["Apple", "Google", "Microsoft", "Adobe"], correctAnswer: 1 },
  { id: 28, category: "technology", text: "ما وظيفة CSS الأساسية؟", options: ["إدارة قاعدة البيانات", "تنسيق صفحات الويب", "تشغيل الخادم", "تشفير الملفات"], correctAnswer: 1 },
  { id: 29, category: "technology", text: "ما الأداة الشائعة لحفظ نسخ الكود وتتبع التعديلات؟", options: ["Git", "Excel", "Photoshop", "PowerPoint"], correctAnswer: 0 },
  { id: 30, category: "technology", text: "ماذا يعني API غالبًا؟", options: ["واجهة برمجة التطبيقات", "معالج الصور الآلي", "نظام حماية داخلي", "ملف تثبيت التطبيقات"], correctAnswer: 0 }
];
