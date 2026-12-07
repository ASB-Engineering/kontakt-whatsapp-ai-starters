/**
 * Two-Way WhatsApp AI Reply Layer for Braze, MoEngage, and Customer.io
 *
 * Why this exists:
 * - Customer.io WhatsApp workflows only branch on single inbound keywords and lack
 *   a multi-turn AI agent or shared human inbox.
 * - Braze and MoEngage excel at outbound segmentation & email/push orchestration,
 *   but leave open-ended WhatsApp customer replies to rigid chatbot trees.
 *
 * Pattern:
 * 1. Your lifecycle platform (Braze, MoEngage, or Customer.io) triggers a webhook to
 *    POST https://api.usekontakt.com/v1/events (or POST /v1/messages/whatsapp).
 * 2. Kontakt sends the outbound WhatsApp template and hands any customer reply to a
 *    multi-turn Kontakt AI agent (or human team in the Forever-Thread inbox).
 * 3. Outcomes sync back automatically (native Customer.io connector, or API Call
 *    journey step for Braze / MoEngage).
 */

export const customerIoWebhookConfig = {
  method: "POST",
  url: "https://api.usekontakt.com/v1/events",
  headers: {
    Authorization: "Bearer pk_live_your_key",
    "Content-Type": "application/json",
    // Customer.io automatically sends X-CIO-Idempotency-Key which Kontakt reads natively.
  },
  body: {
    user_id: "{{customer.id}}",
    email: "{{customer.email}}",
    phone: "{{customer.phone}}",
    event: "kyc_dropped_off",
    traits: {
      first_name: "{{customer.first_name}}",
      plan: "{{customer.plan}}",
    },
    properties: {
      source: "customer_io",
      step: "document_upload",
    },
  },
};

export const brazeWebhookConfig = {
  method: "POST",
  url: "https://api.usekontakt.com/v1/events",
  headers: {
    Authorization: "Bearer pk_live_your_key",
    "Content-Type": "application/json",
  },
  body: {
    user_id: "{{${user_id}}}",
    email: "{{${email_address}}}",
    phone: "{{${phone_number}}}",
    event: "braze_winback_nudge",
    traits: {
      first_name: "{{${first_name}}}",
    },
    properties: {
      source: "braze",
      campaign: "{{campaign.${name}}}",
    },
    idempotency_key: "{{campaign.${dispatch_id}}}-{{${user_id}}}",
  },
};

export const moengageWebhookConfig = {
  method: "POST",
  url: "https://api.usekontakt.com/v1/events",
  headers: {
    Authorization: "Bearer pk_live_your_key",
    "Content-Type": "application/json",
  },
  body: {
    user_id: "{{UserAttribute['ID']}}",
    email: "{{UserAttribute['Email']}}",
    phone: "{{UserAttribute['Mobile Number']}}",
    event: "moengage_cart_recovery",
    traits: {
      first_name: "{{UserAttribute['First Name']}}",
    },
    properties: {
      source: "moengage",
    },
  },
};

const BASE_URL = (process.env.KONTAKT_API_BASE_URL || "https://api.usekontakt.com/v1").replace(/\/$/, "");
const API_KEY = process.env.KONTAKT_API_KEY || "";

export async function triggerLifecycleTwoWayJourney(params: {
  source: "braze" | "moengage" | "customer_io";
  userId: string;
  phone: string;
  email?: string;
  firstName?: string;
  event: string;
  properties?: Record<string, unknown>;
  idempotencyKey: string;
}) {
  if (!API_KEY) throw new Error("Set KONTAKT_API_KEY before running.");

  const res = await fetch(`${BASE_URL}/events`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": params.idempotencyKey,
    },
    body: JSON.stringify({
      user_id: params.userId,
      email: params.email,
      phone: params.phone,
      event: params.event,
      traits: params.firstName ? { first_name: params.firstName } : undefined,
      properties: { source: params.source, ...(params.properties || {}) },
      idempotency_key: params.idempotencyKey,
    }),
  });

  if (!res.ok) {
    throw new Error(`Kontakt /v1/events failed (${res.status}): ${await res.text()}`);
  }

  return res.json();
}
