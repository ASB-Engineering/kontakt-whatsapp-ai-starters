/**
 * Inspect Africa / Nigeria SMS Sender ID carrier approvals (MTN, Airtel, Glo, 9mobile)
 * via GET /v1/sms/senders and send carrier-compliant transactional or marketing SMS.
 *
 * Run: npx tsx examples/africa-sms-sender-ids/check-and-send.ts
 */

const BASE_URL = (process.env.KONTAKT_API_BASE_URL || "https://api.usekontakt.com/v1").replace(/\/$/, "");
const API_KEY = process.env.KONTAKT_API_KEY || "";

interface SenderRecord {
  id: string;
  sender_id: string;
  status: string;
  networks?: Record<string, string>;
}

export async function listApprovedSenders(): Promise<SenderRecord[]> {
  if (!API_KEY) throw new Error("Set KONTAKT_API_KEY before running.");

  const res = await fetch(`${BASE_URL}/sms/senders`, {
    headers: { Authorization: `Bearer ${API_KEY}` },
  });
  if (!res.ok) throw new Error(`GET /v1/sms/senders failed (${res.status}): ${await res.text()}`);

  const json = (await res.json()) as { data?: SenderRecord[] };
  return json.data || [];
}

export async function sendTransactionalSms(params: {
  phone: string;
  text: string;
  from?: string;
  idempotencyKey: string;
}) {
  if (!API_KEY) throw new Error("Set KONTAKT_API_KEY before running.");

  const res = await fetch(`${BASE_URL}/messages/sms`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": params.idempotencyKey,
    },
    body: JSON.stringify({
      phone: params.phone,
      text: params.text,
      purpose: "transactional",
      ...(params.from ? { from: params.from } : {}),
    }),
  });

  if (!res.ok) throw new Error(`POST /v1/messages/sms failed (${res.status}): ${await res.text()}`);
  return res.json();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  listApprovedSenders()
    .then((senders) => {
      console.log("Registered SMS Sender IDs & per-network approvals:");
      console.log(JSON.stringify(senders, null, 2));
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
