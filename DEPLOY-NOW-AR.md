# النشر الآن على Netlify

هذه النسخة تعالج خطأ البناء الذي كان سببه تشغيل فحص TypeScript الصارم أثناء نشر الواجهة، كما تصلح السطر غير الصحيح في عنوان API.

## على GitHub
1. فك الضغط.
2. ارفع **محتويات** المجلد إلى جذر مستودع `quizora-championship`.
3. وافق على استبدال الملفات ثم Commit changes.

## Netlify
- Base directory: اتركه فارغًا
- Build command: `npm run build -w client`
- Publish directory: `client/dist`

يوجد ملف `netlify.toml` يضع هذه القيم تلقائيًا، لذلك يمكن أيضًا ترك حقول البناء فارغة.

بعد نجاح الواجهة سننشر مجلد `server` على Render ونضيف متغير `VITE_API_URL` في Netlify.
