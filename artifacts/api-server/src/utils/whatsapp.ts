// Lightweight WhatsApp helper (supports Twilio or Meta WABA tokens if configured)
// Uses global fetch available in modern Node.js runtimes. If your runtime lacks fetch, install node-fetch.
export async function sendWhatsApp(to: string, message: string): Promise<void> {
  // Try Twilio if configured
  const TWILIO_SID = process.env.TWILIO_ACCOUNT_SID;
  const TWILIO_TOKEN = process.env.TWILIO_AUTH_TOKEN;
  const TWILIO_FROM = process.env.TWILIO_WHATSAPP_FROM; // e.g. 'whatsapp:+1415...'
  if (TWILIO_SID && TWILIO_TOKEN && TWILIO_FROM) {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_SID}/Messages.json`;
    const body = new URLSearchParams();
    body.set("From", TWILIO_FROM);
    body.set("To", `whatsapp:${to}`);
    body.set("Body", message);
    await fetch(url, { method: "POST", headers: { Authorization: `Basic ${Buffer.from(`${TWILIO_SID}:${TWILIO_TOKEN}`).toString("base64")}` }, body });
    return;
  }

  // Try Meta WhatsApp Cloud API if configured
  const META_TOKEN = process.env.META_WABA_TOKEN; // Bearer token
  const META_PHONE_ID = process.env.META_WABA_PHONE_ID; // phone-number-id
  if (META_TOKEN && META_PHONE_ID) {
    const url = `https://graph.facebook.com/v15.0/${META_PHONE_ID}/messages`;
    const body = { messaging_product: "whatsapp", to, type: "text", text: { body: message } };
    await fetch(url, { method: "POST", headers: { Authorization: `Bearer ${META_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return;
  }

  // Fallback: just log (no-op)
  console.warn("No WhatsApp provider configured (TWILIO_* or META_WABA_*). Message skipped.", { to, message });
}
