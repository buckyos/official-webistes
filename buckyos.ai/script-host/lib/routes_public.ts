// The public site API under /api/v1 (doc/site-api.md): messages to the team, record pages, the invite-code sale
// and the PayPal return pages.

import type { SiteService } from "./service.ts";
import { clientIp, HttpError, json, RateLimit, readJson, redirect } from "./util.ts";

const requestLimit = new RateLimit(30, 10 * 60_000);
const orderLimit = new RateLimit(10, 10 * 60_000);

export async function publicApi(svc: SiteService, request: Request, url: URL, info?: Deno.ServeHandlerInfo): Promise<Response | null> {
  const path = url.pathname.replace(/^\/api/, "");
  const method = request.method;

  // Local development only: ?fail=1 answers 503 like a server that is down.
  if (svc.options.dev && url.searchParams.get("fail") === "1") return json({ error: "unavailable" }, 503);

  if (method === "POST" && path === "/v1/requests") {
    if (!requestLimit.allow(clientIp(request, info))) return json({ error: "rate_limited" }, 429);
    const r = svc.createRequest(await readJson(request));
    return json({ id: r.id, key: r.key, status: "received" }, r.created ? 201 : 200);
  }

  let m = path.match(/^\/v1\/requests\/([A-Z0-9-]{3,20})$/);
  if (method === "GET" && m) {
    const view = svc.publicRequest(m[1], url.searchParams.get("key") ?? "");
    return view ? json(view) : json({ error: "not_found" }, 404);
  }

  if (method === "GET" && path === "/v1/invite-sale") {
    const sale = svc.saleInfo();
    const forced = svc.options.dev ? url.searchParams.get("state") : null;
    if (forced === "plenty" || forced === "low" || forced === "sold-out" || forced === "paused") {
      return json({ ...sale, state: forced, ...(forced === "sold-out" ? { next_batch: sale.next_batch ?? "2027-01-01" } : {}) });
    }
    return json(sale, 200, { "cache-control": "public, max-age=15" });
  }

  if (method === "POST" && path === "/v1/invite-orders") {
    if (!orderLimit.allow(clientIp(request, info))) return json({ error: "rate_limited" }, 429);
    const r = await svc.createOrder(await readJson(request, 8 * 1024), request);
    return json({ order_id: r.order_id, checkout_url: r.checkout_url }, r.created ? 201 : 200);
  }

  m = path.match(/^\/v1\/invite-orders\/([A-Z0-9-]{3,20})$/);
  if (method === "GET" && m) {
    const view = svc.publicOrder(m[1], url.searchParams.get("key") ?? "");
    return view ? json(view) : json({ error: "not_found" }, 404);
  }

  if (method === "GET" && path === "/v1/paypal/return") {
    return redirect(await svc.paypalReturn(url.searchParams.get("order") ?? "", url.searchParams.get("token")));
  }
  if (method === "GET" && path === "/v1/paypal/cancel") {
    return redirect(svc.paypalCancel(url.searchParams.get("order") ?? ""));
  }

  if (svc.options.dev && path === "/v1/dev/checkout") {
    const order = url.searchParams.get("order") ?? "";
    if (method === "POST") {
      const form = await request.formData();
      return redirect(await svc.devPay(order, form.get("action") === "pay"));
    }
    return devCheckoutPage(svc, order);
  }

  return null;
}

/** A plain page standing in for PayPal's approval page while developing. */
function devCheckoutPage(svc: SiteService, orderId: string): Response {
  const o = svc.order(orderId);
  if (!o) return json({ error: "not_found" }, 404);
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Dev checkout</title>
<body style="font:16px system-ui;max-width:28rem;margin:4rem auto;padding:0 1rem">
<h1 style="font-size:20px">Development checkout</h1>
<p>Stands in for PayPal while developing. No money moves.</p>
<p>Order <b>${esc(o.id)}</b> · ${esc(o.email)} · ${(o.amount_cents / 100).toFixed(2)} ${esc(o.currency)} · status ${esc(o.status)}</p>
<form method="post" style="display:flex;gap:12px">
<button name="action" value="pay" style="padding:10px 16px">Pay</button>
<button name="action" value="cancel" style="padding:10px 16px">Cancel</button>
</form></body>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

export function errorResponse(e: unknown): Response {
  if (e instanceof HttpError) return json({ error: e.code, ...e.extra }, e.status);
  console.error(e);
  return json({ error: "internal" }, 500);
}
