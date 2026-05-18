import { Router, type IRouter, type Request, type Response } from "express";
import { eq, sql } from "drizzle-orm";
import { createHash } from "crypto";
import { getAuth, clerkClient } from "@clerk/express";
import { db, emailFingerprints as emailFingerprintsTable, auditLogs as auditLogsTable, emailSubscribers as emailSubscribersTable } from "@workspace/db";
import { sendVerificationEmail } from "../utils/email";

const router: IRouter = Router();

function hashEmail(email: string): string {
  return createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

router.post("/auth/log-activity", async (req: Request, res: Response): Promise<void> => {
  const auth = getAuth(req);
  const userId = auth?.userId ?? null;
  const { action, details } = req.body as { action?: string; details?: string };

  let userEmail = "";
  if (userId) {
    try {
      const user = await clerkClient.users.getUser(userId);
      userEmail = user.emailAddresses?.[0]?.emailAddress ?? "";
    } catch {}
  }

  try {
    await db.insert(auditLogsTable).values({
      userId: userId ?? null,
      userEmail: userEmail || null,
      action: action ?? "login",
      details: details ?? null,
      ipAddress: (req.headers["x-forwarded-for"] as string | undefined) ?? req.ip ?? null,
    });
  } catch {}

  res.json({ ok: true });
});

router.post("/user/subscribe", async (req: Request, res: Response): Promise<void> => {
  const email = (req.body as { email?: string }).email?.trim().toLowerCase() ?? "";
  if (!email || !isValidEmail(email)) {
    res.status(400).json({ error: "invalid_email", message: "يرجى إدخال بريد إلكتروني صالح." });
    return;
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  const [existing] = await db
    .select()
    .from(emailSubscribersTable)
    .where(eq(emailSubscribersTable.email, email));

  if (existing) {
    await db.update(emailSubscribersTable).set({
      verificationCode: code,
      verified: false,
      codeExpiresAt: expiresAt,
      updatedAt: new Date(),
    }).where(eq(emailSubscribersTable.email, email));
  } else {
    await db.insert(emailSubscribersTable).values({
      email,
      verificationCode: code,
      verified: false,
      codeExpiresAt: expiresAt,
    });
  }

  try {
    await sendVerificationEmail(email, code);
  } catch (err) {
    console.error("Failed to send verification email", { err, email });
    res.status(500).json({ error: "email_send_failed", message: "فشل إرسال رمز التحقق. الرجاء المحاولة لاحقاً." });
    return;
  }

  res.json({ ok: true, message: "verification_sent" });
});

router.post("/user/verify-subscription", async (req: Request, res: Response): Promise<void> => {
  const { email, code } = req.body as { email?: string; code?: string };
  const normalizedEmail = email?.trim().toLowerCase() ?? "";
  if (!normalizedEmail || !isValidEmail(normalizedEmail) || !code) {
    res.status(400).json({ error: "invalid_payload", message: "البريد أو الرمز غير صالح." });
    return;
  }

  const [subscriber] = await db
    .select()
    .from(emailSubscribersTable)
    .where(eq(emailSubscribersTable.email, normalizedEmail));

  if (!subscriber || subscriber.verificationCode !== code) {
    res.status(400).json({ error: "invalid_code", message: "رمز التحقق غير صالح." });
    return;
  }

  if (subscriber.codeExpiresAt.getTime() < Date.now()) {
    res.status(400).json({ error: "expired_code", message: "انتهى صلاحية رمز التحقق. الرجاء طلب رمز جديد." });
    return;
  }

  await db.update(emailSubscribersTable).set({ verified: true, updatedAt: new Date() })
    .where(eq(emailSubscribersTable.email, normalizedEmail));

  res.json({ ok: true, verified: true, message: "subscription_verified" });
});

router.post("/user/track-email", async (req: Request, res: Response): Promise<void> => {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  let email = "";
  try {
    const user = await clerkClient.users.getUser(userId);
    email = user.emailAddresses?.[0]?.emailAddress ?? "";
  } catch {
    res.status(400).json({ error: "Could not retrieve user email" });
    return;
  }

  if (!email) { res.json({ ok: true }); return; }

  const emailHash = hashEmail(email);

  const [existing] = await db
    .select()
    .from(emailFingerprintsTable)
    .where(eq(emailFingerprintsTable.emailHash, emailHash));

  if (existing) {
    if (existing.isBlocked) {
      res.status(403).json({ error: "blocked", message: "هذا البريد الإلكتروني محظور من استخدام الخدمة." });
      return;
    }
    await db.update(emailFingerprintsTable)
      .set({ userId, lastSeenAt: new Date() })
      .where(eq(emailFingerprintsTable.emailHash, emailHash));
  } else {
    await db.insert(emailFingerprintsTable).values({
      emailHash,
      userId,
      deleteCount: 0,
      isBlocked: false,
    });
  }

  res.json({ ok: true, emailHash });
});

router.post("/user/report-delete", async (req: Request, res: Response): Promise<void> => {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  let email = "";
  try {
    const user = await clerkClient.users.getUser(userId);
    email = user.emailAddresses?.[0]?.emailAddress ?? "";
  } catch {}

  if (email) {
    const emailHash = hashEmail(email);
    const [existing] = await db
      .select()
      .from(emailFingerprintsTable)
      .where(eq(emailFingerprintsTable.emailHash, emailHash));

    if (existing) {
      const newCount = existing.deleteCount + 1;
      await db.update(emailFingerprintsTable)
        .set({
          deleteCount: newCount,
          isBlocked: newCount >= 3,
          lastSeenAt: new Date(),
        })
        .where(eq(emailFingerprintsTable.emailHash, emailHash));
    }
  }

  res.json({ ok: true });
});

export default router;
