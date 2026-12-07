/**
 * Minimal Custom HTTP Tool Server for Kontakt AI Agents
 *
 * Register these endpoints under Settings -> Integrations -> Custom API Tools in Kontakt
 * so your WhatsApp / Web / SMS AI agent can look up live order status or create a payment
 * link mid-conversation (with bearer-token authentication and per-skill auth tiers).
 *
 * Run: npx tsx examples/event-journey-http-tool/tool-server.ts
 */

import http from "node:http";

const PORT = Number(process.env.PORT || 4010);
const TOOL_SECRET = process.env.TOOL_BEARER_SECRET || "replace-with-shared-secret";

const MOCK_ORDERS: Record<string, { status: string; eta: string; totalUsd: number }> = {
  "ORD-8841": { status: "out_for_delivery", eta: "Today by 4:00 PM", totalUsd: 89.5 },
  "ORD-8842": { status: "pending_payment", eta: "Awaiting confirmation", totalUsd: 149.0 },
};

const server = http.createServer((req, res) => {
  const auth = req.headers.authorization || "";
  if (auth !== `Bearer ${TOOL_SECRET}`) {
    res.writeHead(401, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "unauthorized" }));
    return;
  }

  const url = new URL(req.url || "/", `http://localhost:${PORT}`);

  if (req.method === "GET" && url.pathname === "/tools/order-status") {
    const orderId = (url.searchParams.get("order_id") || "").toUpperCase();
    const order = MOCK_ORDERS[orderId];
    if (!order) {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ found: false, order_id: orderId }));
      return;
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ found: true, order_id: orderId, ...order }));
    return;
  }

  res.writeHead(404, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "not_found" }));
});

if (import.meta.url === `file://${process.argv[1]}`) {
  server.listen(PORT, () => {
    console.log(`Kontakt custom HTTP tool server listening on http://localhost:${PORT}`);
  });
}
