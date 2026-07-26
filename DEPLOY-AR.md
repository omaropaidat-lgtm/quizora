# نشر Quizora مجانًا

## Netlify — الواجهة
- Base directory: اتركه فارغًا
- Build command: `npm run build -w client`
- Publish directory: `client/dist`
- أضف متغير البيئة `VITE_API_URL` وضع فيه رابط Render بدون شرطة في النهاية.

## Render — الخادم
أنشئ Web Service من المستودع واستخدم:
- Root Directory: `server`
- Build Command: `npm install && npm run build`
- Start Command: `npm start`
- Health Check: `/api/health`

بعد ظهور رابط Render، ضعه في Netlify داخل `VITE_API_URL` ثم أعد النشر.
