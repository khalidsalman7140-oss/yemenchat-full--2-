# نشر وتشغيل يمن شات + عامل الوكيل

ملف هذا يشرح خطوات إعداد المتغيرات البيئية، نشر التطبيق على Render/Vercel/Netlify، وتشغيل العامل الخلفي لمعالجة `agent_jobs`، مع نصائح للـ mobile/web (PWA).

1) المتغيرات البيئية الأساسية
- `DATABASE_URL` — سلسلة اتصال PostgreSQL
- `SESSION_SECRET` — سلسلة سرية للجلسات
- `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY` — مفاتيح Clerk
- `AI_INTEGRATIONS_GEMINI_BASE_URL`, `AI_INTEGRATIONS_GEMINI_API_KEY` — Gemini (موجود في `.env.example`)
- (اختياري) `OPENAI_API_KEY` — لتمكين موصل OpenAI
- (اختياري) `GITHUB_TOKEN` — لتمكين النشر التلقائي للمشروعات إلى GitHub
- (اختياري) `KAGGLE_USERNAME`, `KAGGLE_KEY` — لتمكين Kaggle (غالباً عبر CLI)
- `ADMIN_EMAIL`, `ADMIN_KEY` — إعدادات لوحة الإدارة

2) نشر الواجهة والخادم
- Render: أنشئ خدمة Web Service لمجلد `artifacts/api-server` واضبط `start` script كـ `pnpm run start`. أضف متغيرات البيئة أعلاه في لوحة Render. لإنشاء العامل، أضف خدمة Worker تشتغل الأمر:

```
pnpm run worker
```

- Vercel: أنشئ مشروعًا مرتبطًا بالمستودع، حدّد مجلد `artifacts/khalid-agent` كـ Frontend و`artifacts/api-server` كـ Backend Serverless Functions إن أردت تحويل النقاط إلى serverless. ملاحظة: العامل الخلفي يحتاج خدمة دائمة (Render/Heroku/VPS)؛ Vercel مناسب للـ frontend وserverless.

- Netlify: مماثل Vercel للواجهة، والخادم أو العامل يحتاج خدمة منفصلة.

3) تشغيل العامل محلياً
- بعد بناء المشروع:

```bash
pnpm --filter @workspace/api-server build
pnpm --filter @workspace/api-server run worker
```

4) نصائح لتشغيل مستمر (production)
- استخدم Process Manager (pm2) أو service unit على VPS أو Render background worker.
- راقب السجلات (logs) وادفع إشعارات للأدمِن عند فشل المهام.
- تأكد من أن مفاتيح API محفوظة في متغيرات بيئة، لا ترفعها للمستودع.

5) إرشادات PWA وواجهة الجوال
- أ) تأكد من أن الواجهة تملك manifest.json وservice worker (ملفات في `artifacts/khalid-agent/public`).
- ب) اضبط meta viewport وAPIs لإرسال الإشعارات (Push) إن رغبت.
- ج) وظّف تقنيات responsive وCSS متجاوب (Tailwind/variants) لتجربة جيدة على الموبايل والكمبيوتر.
- د) لإصدار Native-like: استخدم Capacitor أو TWA (Trusted Web Activity) لنشر الويب كتطبيق على Android.

6) ماذا أفعل إذا نقصت مفاتيح؟
- التطبيق سيعمل بميزات محدودة (مثلاً: Gemini موجود سيعمل). العامل الخلفي سيتجاهل استدعاءات موصلات إذا لم تتوفر المفاتيح، ويضع الحالة `failed` مع رسالة خطأ في `agent_jobs`.

7) خطوات سريعة بعد النشر
- اضبط `ADMIN_EMAIL` ليكون بريد خالد.
- شغّل العامل كخدمة منفصلة.
- اختبر تدفق إنشاء مشروع → إرسال رسالة → ظهور رد الوكيل في المحادثة.
