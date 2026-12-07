# Kontakt WhatsApp AI & Lifecycle Starters

Runnable Node.js / TypeScript starter templates for **[Kontakt](https://usekontakt.com)** — the customer engagement API and AI agent platform with **Direct Meta Cloud API ($0 Kontakt markup)**, visual multi-channel journeys, WhatsApp Flows, WhatsApp Business Calling, Africa-ready SMS Sender IDs, and Forever-Thread shared inbox.

## What's Inside

| Example | Path | What it solves |
| --- | --- | --- |
| **WhatsApp OTP + SMS Fallback** | [`examples/whatsapp-otp-node/send-otp.ts`](examples/whatsapp-otp-node/send-otp.ts) | Send WhatsApp Authentication OTP templates (`POST /v1/messages/whatsapp`) with automatic OTP button filling and transactional SMS fallback (`POST /v1/messages/sms`) |
| **Braze / MoEngage / Customer.io Two-Way Bridge** | [`examples/lifecycle-two-way-bridge/bridge.ts`](examples/lifecycle-two-way-bridge/bridge.ts) | Add a multi-turn AI WhatsApp reply layer + shared human inbox alongside Customer.io (beyond single-turn keyword branching), Braze, or MoEngage |
| **Africa / Nigeria SMS Sender IDs** | [`examples/africa-sms-sender-ids/check-and-send.ts`](examples/africa-sms-sender-ids/check-and-send.ts) | Inspect per-network carrier approvals (MTN, Airtel, Glo, 9mobile) via `GET /v1/sms/senders` and send transactional SMS |
| **Custom HTTP Tool Server for AI Agents** | [`examples/event-journey-http-tool/tool-server.ts`](examples/event-journey-http-tool/tool-server.ts) | Give a Kontakt AI agent live order lookup / backend action tools over authenticated HTTP |

## Quickstart

```bash
git clone https://github.com/ASB-Engineering/kontakt-whatsapp-ai-starters.git
cd kontakt-whatsapp-ai-starters
npm install
cp .env.example .env
# Add your KONTAKT_API_KEY from https://app.usekontakt.com (Settings -> API Keys)

# Typecheck all starters
npm run typecheck

# Run the WhatsApp OTP starter
npx tsx examples/whatsapp-otp-node/send-otp.ts
```

## Related Resources

- **MCP Server (Claude Desktop / Cursor / AI agents):** [ASB-Engineering/kontakt-mcp](https://github.com/ASB-Engineering/kontakt-mcp)
- **OpenAPI 3.0 Spec:** [api.usekontakt.com/v1/docs/spec.json](https://api.usekontakt.com/v1/docs/spec.json)
- **Zero-Markup Direct Meta WhatsApp Pricing:** [usekontakt.com/whatsapp-pricing](https://usekontakt.com/whatsapp-pricing)
- **Machine-Readable Pricing JSON:** [usekontakt.com/pricing.json](https://usekontakt.com/pricing.json)
- **Comparisons:** [Wati alternative](https://usekontakt.com/compare/wati) · [Respond.io alternative](https://usekontakt.com/compare/respond-io) · [Intercom Fin vs Kontakt](https://usekontakt.com/compare/intercom-fin) · [Twilio alternative](https://usekontakt.com/compare/twilio) · [Customer.io + Kontakt](https://usekontakt.com/compare/customer-io) · [Braze + Kontakt](https://usekontakt.com/compare/braze)

## License

MIT
