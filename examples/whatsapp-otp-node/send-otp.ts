/**
 * Send a WhatsApp Authentication OTP via Kontakt (/v1/messages/whatsapp)
 * with automatic transactional SMS fallback (/v1/messages/sms).
 *
 * Works across Direct Meta Cloud API ($0 Kontakt markup), 360dialog, and Infobip.
 * Run: npx tsx examples/whatsapp-otp-node/send-otp.ts
 */

const BASE_URL = (process.env.KONTAKT_API_BASE_URL || "https://api.usekontakt.com/v1").replace(/\/$/, "");
const API_KEY = process.env.KONTAKT_API_KEY || "";

export interface SendOtpOptions {
  userId?: string;
  phone: string;
  code: string;
  templateName?: string;
  language?: string;
  attemptId: string;
}

export async function sendWhatsAppOtpWithSmsFallback(opts: SendOtpOptions) {
  if (!API_KEY) throw new Error("Set KONTAKT_API_KEY before running.");

  const waRes = await fetch(`${BASE_URL}/messages/whatsapp`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `wa-otp-${opts.attemptId}`,
    },
    body: JSON.stringify({
      user_id: opts.userId,
      phone: opts.phone,
      template: opts.templateName || process.env.WHATSAPP_OTP_TEMPLATE || "login_otp",
      language: opts.language || "en",
      // For approved authentication templates, Kontakt automatically maps variables[0]
      // into both the body and the OTP copy-code button across Meta, 360dialog, and Infobip.
      variables: [opts.code],
    }),
  });

  if (waRes.ok) {
    return { channel: "whatsapp" as const, data: await waRes.json() };
  }

  // Fallback to carrier-approved transactional SMS if WhatsApp send fails
  const smsRes = await fetch(`${BASE_URL}/messages/sms`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `sms-otp-${opts.attemptId}`,
    },
    body: JSON.stringify({
      user_id: opts.userId,
      phone: opts.phone,
      purpose: "transactional",
      text: `Your verification code is ${opts.code}. It expires in 10 minutes.`,
    }),
  });

  if (!smsRes.ok) {
    throw new Error(`Both WhatsApp (${waRes.status}) and SMS (${smsRes.status}) OTP sends failed.`);
  }

  return { channel: "sms" as const, data: await smsRes.json() };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  sendWhatsAppOtpWithSmsFallback({
    userId: process.env.TEST_USER_ID || "usr_demo_123",
    phone: process.env.TEST_PHONE || "+2348031234567",
    code,
    attemptId: `${Date.now()}`,
  })
    .then((out) => console.log("OTP delivered via", out.channel, JSON.stringify(out.data, null, 2)))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
