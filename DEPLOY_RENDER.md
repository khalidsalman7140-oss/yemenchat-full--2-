قبل النشر على Render اتبع الخطوات التالية محلياً ثم اضبط المتغيرات في لوحة Render.

1) تثبيت الاعتماديات وبناء الحزمة (محليًا)

```bash
# من جذر المشروع
npm install -g pnpm
pnpm install --frozen-lockfile
pnpm build
```

2) تحديث مخطط قاعدة البيانات (Drizzle)

تأكد من أن `DATABASE_URL` يشير إلى قاعدة Postgres (يمكنك استخدام تنفيذ "One-Click" على Render لإنشاء DB ثم نسخ `connectionString` هنا). ثم شغّل:

```bash
pnpm --filter @workspace/db run push
```

3) متغيرات البيئة الأساسية (اضبطها في لوحة Render > Services > yemenchat)

- `SESSION_SECRET` (يمكن توليده تلقائياً)
- `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, `VITE_CLERK_PUBLISHABLE_KEY`
- `EMAIL_SMTP_HOST`, `EMAIL_SMTP_PORT`, `EMAIL_SMTP_USER`, `EMAIL_SMTP_PASS`, `EMAIL_SMTP_SECURE`
- `EMAIL_FROM` (مثال: "Yemen Chat <no-reply@yemenchat.com>")
- أي مفاتيح أخرى مثل `AI_INTEGRATIONS_GEMINI_API_KEY`, `TWILIO_*` إلخ.

4) نشر على Render

- اربط هذا المستودع في Render كخدمة من النوع "Web Service" باسم `yemenchat`.
- استخدم `node` runtime أو اترك إعدادات `render.yaml` في الجذر وسيقوم Render بقراءتها تلقائياً.
- بعد الإعداد، شغّل خدمة واحدة للخادم (ستبني الواجهة الخلفية والواجهة الأمامية تلقائياً حسب `buildCommand`).

5) ملاحظات تشغيلية

- بعد أول نشر، افتح Shell في Render واشغّل `pnpm --filter @workspace/db run push` لتطبيق جدول `email_subscribers` إن لم يحدث تلقائياً.
- لا تنشر مفاتيح حساسة في ملفات — استخدم إعداد المتغيرات في لوحة Render و`sync: false` لحماية القيم.

إذا تريدي، أستطيع:
- توليد ملف `Dockerfile` بدلًا من الاعتماد على `render.yaml`
- تشغيل `drizzle-kit push` عبر مهمة واحدة على Render بعد إعطائي صلاحية الوصول
- حذف بقايا ملفات أو مراجع Replit المتبقية في المستودع
