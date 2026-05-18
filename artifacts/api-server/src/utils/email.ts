import nodemailer from "nodemailer";

export async function sendVerificationEmail(to: string, code: string): Promise<void> {
  const host = process.env.EMAIL_SMTP_HOST;
  const port = Number(process.env.EMAIL_SMTP_PORT ?? "0");
  const user = process.env.EMAIL_SMTP_USER;
  const pass = process.env.EMAIL_SMTP_PASS;
  const secure = process.env.EMAIL_SMTP_SECURE === "true";
  const from = process.env.EMAIL_FROM ?? "Yemen Chat <no-reply@yemenchat.com>";

  if (!host || !port || !user || !pass) {
    throw new Error("SMTP email configuration is not fully provided.");
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  const html = `
    <div style="font-family: Arial, sans-serif; line-height:1.5; color:#111;">
      <h2 style="color:#7c3aed;">رمز التحقق من يمن شات</h2>
      <p>هذا هو رمز التحقق الخاص بك لتأكيد المتابعة والتحديثات المباشرة.</p>
      <p style="font-size:1.75rem; font-weight:700; margin:1rem 0;">${code}</p>
      <p style="color:#555;">إذا لم تطلب هذا الرمز، فتجاهل هذه الرسالة.</p>
      <p style="margin-top:1rem; color:#888;">يمن شات | Yemen Chat</p>
    </div>
  `;

  await transporter.sendMail({
    from,
    to,
    subject: "رمز التحقق من يمن شات",
    text: `رمز التحقق الخاص بك هو ${code}.`,
    html,
  });
}
