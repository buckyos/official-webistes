// End-to-end tests of the site API and admin API against a fake PayPal and a fake Zone (verify-hub, control-panel).
// Run: cd script-host && deno test -A test/

import { assert, assertEquals, assertMatch } from "./assert.ts";
import { adminApi, type AdminOptions } from "../lib/routes_admin.ts";
import { errorResponse, publicApi } from "../lib/routes_public.ts";
import { SiteService } from "../lib/service.ts";
import { updateSettings } from "../lib/settings.ts";
import { Store } from "../lib/store.ts";

// ---------- Fake PayPal ----------

interface FakeOrder {
  id: string;
  status: string;
  amount: string;
  currency: string;
  captured: boolean;
}

function fakePaypal() {
  const orders = new Map<string, FakeOrder>();
  const calls: string[] = [];
  let failCreate = false;
  let n = 0;
  const server = Deno.serve({ port: 0, onListen: () => {} }, async (req) => {
    const url = new URL(req.url);
    calls.push(`${req.method} ${url.pathname}`);
    if (url.pathname === "/v1/oauth2/token") {
      if (req.headers.get("authorization") !== `Basic ${btoa("cid:secret")}`) return Response.json({ error: "invalid_client" }, { status: 401 });
      return Response.json({ access_token: "tok", expires_in: 3600 });
    }
    if (req.headers.get("authorization") !== "Bearer tok") return Response.json({ name: "AUTHENTICATION_FAILURE" }, { status: 401 });
    if (req.method === "POST" && url.pathname === "/v2/checkout/orders") {
      if (failCreate) return Response.json({ name: "INTERNAL_SERVER_ERROR" }, { status: 500 });
      const body = await req.json();
      const unit = body.purchase_units[0];
      const id = `PP${++n}`;
      orders.set(id, { id, status: "PAYER_ACTION_REQUIRED", amount: unit.amount.value, currency: unit.amount.currency_code, captured: false });
      return Response.json({
        id,
        status: "PAYER_ACTION_REQUIRED",
        links: [{ rel: "payer-action", href: `https://paypal.test/checkoutnow?token=${id}` }],
        _return: body.payment_source.paypal.experience_context.return_url,
      }, { status: 201 });
    }
    const m = url.pathname.match(/^\/v2\/checkout\/orders\/([^/]+)(\/capture)?$/);
    const o = m && orders.get(m[1]);
    if (!o) return Response.json({ name: "RESOURCE_NOT_FOUND" }, { status: 404 });
    const view = () => ({
      id: o.id,
      status: o.status,
      purchase_units: [{
        payments: o.captured ? { captures: [{ id: `CAP-${o.id}`, status: "COMPLETED", amount: { value: o.amount, currency_code: o.currency } }] } : undefined,
      }],
    });
    if (req.method === "GET") return Response.json(view());
    if (o.captured) return Response.json({ name: "UNPROCESSABLE_ENTITY", details: [{ issue: "ORDER_ALREADY_CAPTURED" }] }, { status: 422 });
    if (o.status !== "APPROVED") return Response.json({ name: "UNPROCESSABLE_ENTITY", details: [{ issue: "ORDER_NOT_APPROVED" }] }, { status: 422 });
    o.captured = true;
    o.status = "COMPLETED";
    return Response.json(view(), { status: 201 });
  });
  return {
    url: `http://127.0.0.1:${server.addr.port}`,
    orders,
    calls,
    approve: (id: string) => (orders.get(id)!.status = "APPROVED"),
    setFailCreate: (v: boolean) => (failCreate = v),
    close: () => server.shutdown(),
  };
}

// ---------- Fake Zone ----------

function tokenFor(sub: string) {
  const enc = (o: unknown) => btoa(JSON.stringify(o)).replaceAll("=", "").replaceAll("+", "-").replaceAll("/", "_");
  return `${enc({ alg: "EdDSA" })}.${enc({ sub, iss: "verify-hub" })}.sig`;
}

function fakeZone() {
  const accounts: Record<string, { user_type: string; restricted: boolean }> = {
    alice: { user_type: "admin", restricted: false },
    bob: { user_type: "user", restricted: false },
    carol: { user_type: "admin", restricted: true },
  };
  const server = Deno.serve({ port: 0, onListen: () => {} }, async (req) => {
    const service = new URL(req.url).pathname.split("/").pop();
    const body = await req.json();
    const seq = body.sys[0];
    if (service === "verify-hub" && body.method === "verify_token") {
      const ok = /^[\w-]+\.[\w-]+\.sig$/.test(body.params.session_token) &&
        body.params.expected_target.kind === "system" && body.params.expected_target.service_id === "control-panel";
      return Response.json(ok ? { result: true, sys: [seq] } : { error: "invalid token", code: "invalid_token", sys: [seq] });
    }
    if (service === "control-panel" && body.method === "auth.current_identity") {
      const sub = JSON.parse(atob(body.sys[1].split(".")[1].replaceAll("-", "+").replaceAll("_", "/"))).sub;
      const a = accounts[sub];
      if (!a) return Response.json({ error: "no account", sys: [seq] });
      return Response.json({ result: { kind: "account", user_id: sub, did: `did:bns:${sub}`, show_name: sub, ...a }, sys: [seq] });
    }
    return Response.json({ error: "unknown method", sys: [seq] });
  });
  return { url: `http://127.0.0.1:${server.addr.port}/kapi`, close: () => server.shutdown() };
}

// ---------- Harness ----------

// The rate limits live as long as the process; each test is its own visitor.
let visitors = 0;

async function setup(opts: { dev?: boolean } = {}) {
  const ip = `10.0.0.${++visitors}`;
  const dir = await Deno.makeTempDir();
  const store = new Store(`${dir}/site.sqlite`);
  const pp = fakePaypal();
  const zone = fakeZone();
  const svc = new SiteService(store, { dev: opts.dev ?? false, paypalBaseUrl: pp.url });
  const admin: AdminOptions = {
    dev: opts.dev ?? false,
    appId: "official-site",
    appInstanceId: "official-site@admin",
    auth: { kapiBase: zone.url, targets: [{ kind: "app", app_instance_id: "official-site@admin" }, { kind: "system", service_id: "control-panel" }] },
  };
  const call = async (method: string, path: string, body?: unknown, token?: string) => {
    const url = new URL(`https://buckyos.ai${path}`);
    const headers: Record<string, string> = { "content-type": "application/json", "x-forwarded-for": ip };
    if (token) headers.authorization = `Bearer ${token}`;
    const req = new Request(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    let res: Response | null;
    try {
      res = path.startsWith("/api/admin/v1/") ? await adminApi(svc, admin, req, url) : await publicApi(svc, req, url);
    } catch (e) {
      res = errorResponse(e);
    }
    assert(res, `no route for ${method} ${path}`);
    const text = await res.text();
    return { status: res.status, location: res.headers.get("location"), body: text ? JSON.parse(text) : null };
  };
  const adminToken = tokenFor("alice");
  const asAdmin = (method: string, path: string, body?: unknown) => call(method, path, body, adminToken);
  const close = async () => {
    store.close();
    await pp.close();
    await zone.close();
    await Deno.remove(dir, { recursive: true });
  };
  return { store, svc, pp, call, asAdmin, close };
}

const configurePaypal = (store: Store) => updateSettings(store, { paypal: { env: "sandbox", client_id: "cid", client_secret: "secret" } });

// ---------- Tests ----------

Deno.test("messages: create once, read with the key only", async () => {
  const t = await setup();
  try {
    const body = { type: "support", client_request_id: "abcdefgh1", message: "Setup page did not open", email: "a@example.com", fields: { os: "windows" }, locale: "zh" };
    const first = await t.call("POST", "/api/v1/requests", body);
    assertEquals(first.status, 201);
    assertMatch(first.body.id, /^R-[2-9A-Z]{8}$/);
    assertEquals(first.body.key.length, 16);
    const again = await t.call("POST", "/api/v1/requests", body);
    assertEquals(again.status, 200);
    assertEquals(again.body.id, first.body.id);

    const view = await t.call("GET", `/api/v1/requests/${first.body.id}?key=${first.body.key}`);
    assertEquals(view.status, 200);
    assertEquals(view.body.status, "received");
    assertEquals(view.body.email, undefined);
    assertEquals(view.body.fields, undefined);
    assertEquals((await t.call("GET", `/api/v1/requests/${first.body.id}?key=wrongwrongwrong1`)).status, 404);

    assertEquals((await t.call("POST", "/api/v1/requests", { ...body, type: "x", client_request_id: "abcdefgh2" })).body.error, "bad_type");
    assertEquals((await t.call("POST", "/api/v1/requests", { ...body, message: " ", client_request_id: "abcdefgh3" })).body.error, "empty_message");
    assertEquals((await t.call("POST", "/api/v1/requests", { type: "waitlist", message: "hi", client_request_id: "abcdefgh4" })).body.error, "bad_email");
    assertEquals((await t.call("POST", "/api/v1/requests", { type: "uninstall", client_request_id: "abcdefgh5" })).status, 201);
    assertEquals((await t.call("POST", "/api/v1/requests", { ...body, client_request_id: "short" })).body.error, "missing_client_request_id");
  } finally {
    await t.close();
  }
});

Deno.test("admin: only an unrestricted admin account of the Zone gets in", async () => {
  const t = await setup();
  try {
    assertEquals((await t.call("GET", "/api/admin/v1/config")).status, 200);
    assertEquals((await t.call("GET", "/api/admin/v1/session")).status, 401);
    assertEquals((await t.call("GET", "/api/admin/v1/session", undefined, "garbage")).status, 401);
    assertEquals((await t.call("GET", "/api/admin/v1/session", undefined, tokenFor("bob"))).body.error, "not_admin");
    assertEquals((await t.call("GET", "/api/admin/v1/session", undefined, tokenFor("carol"))).body.error, "not_admin");
    assertEquals((await t.call("GET", "/api/admin/v1/session", undefined, tokenFor("nobody"))).status, 401);
    const ok = await t.asAdmin("GET", "/api/admin/v1/session");
    assertEquals(ok.status, 200);
    assertEquals(ok.body.user_id, "alice");
  } finally {
    await t.close();
  }
});

Deno.test("admin: reply, notify by mail, status and note", async () => {
  const t = await setup();
  try {
    const r = await t.call("POST", "/api/v1/requests", { type: "support", client_request_id: "reply0001", message: "Help", email: "u@example.com", locale: "zh" });
    const reply = await t.asAdmin("POST", `/api/admin/v1/requests/${r.body.id}/reply`, { body: "试试重启一下。", notify: true });
    assertEquals(reply.status, 200);
    const view = await t.call("GET", `/api/v1/requests/${r.body.id}?key=${r.body.key}`);
    assertEquals(view.body.status, "answered");
    assertEquals(view.body.replies[0].author, "BuckyOS 支持");
    const detail = await t.asAdmin("GET", `/api/admin/v1/requests/${r.body.id}`);
    assertEquals(detail.body.outbox.length, 1);
    assertMatch(detail.body.outbox[0].body, /support\/record\/\?id=R-/);
    assertMatch(detail.body.outbox[0].body, /buckyos\.ai\/zh\//);
    assertEquals((await t.asAdmin("POST", `/api/admin/v1/requests/${r.body.id}/status`, { status: "closed" })).status, 200);
    assertEquals((await t.call("GET", `/api/v1/requests/${r.body.id}?key=${r.body.key}`)).body.status, "closed");
    const list = await t.asAdmin("GET", "/api/admin/v1/requests?type=support&status=closed");
    assertEquals(list.body.total, 1);
    assertEquals(list.body.items[0].reply_count, 1);
  } finally {
    await t.close();
  }
});

Deno.test("sale: paused without PayPal, sold out without codes, then plenty / low", async () => {
  const t = await setup();
  try {
    assertEquals((await t.call("GET", "/api/v1/invite-sale")).body.state, "paused");
    configurePaypal(t.store);
    const sold = await t.call("GET", "/api/v1/invite-sale");
    assertEquals(sold.body.state, "sold-out");
    assertMatch(sold.body.next_batch, /^\d{4}-\d{2}-01$/);
    const imported = await t.asAdmin("POST", "/api/admin/v1/codes", { codes: "AAAA1111\nBBBB2222, CCCC3333 bad! AAAA1111", batch: "2026-12" });
    assertEquals(imported.body.added, 3);
    assertEquals(imported.body.duplicates, 1);
    assertEquals(imported.body.invalid_count, 1);
    assertEquals((await t.call("GET", "/api/v1/invite-sale")).body.state, "low");
    updateSettings(t.store, { sale: { low_threshold: 1 } });
    assertEquals((await t.call("GET", "/api/v1/invite-sale")).body.state, "plenty");
    updateSettings(t.store, { sale: { monthly_limit: 0 } });
    assertEquals((await t.call("GET", "/api/v1/invite-sale")).body.state, "sold-out");
    const order = await t.call("POST", "/api/v1/invite-orders", { email: "b@example.com", client_request_id: "order0000", locale: "en" });
    assertEquals(order.status, 409);
    assertEquals(order.body.error, "sold_out");
  } finally {
    await t.close();
  }
});

Deno.test("order: pay at PayPal, capture on return, code shown and mailed", async () => {
  const t = await setup();
  try {
    configurePaypal(t.store);
    await t.asAdmin("POST", "/api/admin/v1/codes", { codes: "CODE0001 CODE0002", batch: "dec" });
    const req = { email: "buyer@example.com", client_request_id: "order0001", locale: "zh" };
    const created = await t.call("POST", "/api/v1/invite-orders", req);
    assertEquals(created.status, 201);
    assertEquals(created.body.checkout_url, "https://paypal.test/checkoutnow?token=PP1");
    const twice = await t.call("POST", "/api/v1/invite-orders", req);
    assertEquals(twice.status, 200);
    assertEquals(twice.body.order_id, created.body.order_id);
    assertEquals(t.pp.orders.size, 1);

    const held = t.store.get<{ state: string; order_id: string }>("SELECT state, order_id FROM invite_codes WHERE code='CODE0001'")!;
    assertEquals(held, { state: "reserved", order_id: created.body.order_id });

    t.pp.approve("PP1");
    const back = await t.call("GET", `/api/v1/paypal/return?order=${created.body.order_id}&token=PP1&PayerID=X`);
    assertEquals(back.status, 303);
    const target = new URL(back.location!, "https://buckyos.ai");
    assertEquals(target.pathname, "/zh/plaza/");
    assertEquals(target.searchParams.get("purchase"), "done");
    const view = await t.call("GET", `/api/v1/invite-orders/${created.body.order_id}?key=${target.searchParams.get("key")}`);
    assertEquals(view.body.status, "paid");
    assertEquals(view.body.code, "CODE0001");
    assertEquals(t.store.get<{ state: string }>("SELECT state FROM invite_codes WHERE code='CODE0001'")!.state, "sold");
    const mail = t.store.all<{ to_email: string; body: string; subject: string }>("SELECT * FROM outbox");
    assertEquals(mail.length, 1);
    assertEquals(mail[0].to_email, "buyer@example.com");
    assertMatch(mail[0].body, /CODE0001/);
    assertEquals(mail[0].subject, "你的 BuckyOS 邀请码");

    // Coming back again (a reload) changes nothing and does not capture twice.
    const again = await t.call("GET", `/api/v1/paypal/return?order=${created.body.order_id}&token=PP1`);
    assertEquals(new URL(again.location!, "https://buckyos.ai").searchParams.get("purchase"), "done");
    assertEquals(t.pp.calls.filter((c) => c.endsWith("/capture")).length, 1);
    assertEquals(t.store.all("SELECT * FROM outbox").length, 1);

    const room = await t.asAdmin("GET", "/api/admin/v1/overview");
    assertEquals(room.body.sale.room, 1);
  } finally {
    await t.close();
  }
});

Deno.test("order: back from PayPal before it is approved waits on the Plaza, not at checkout", async () => {
  const t = await setup();
  try {
    configurePaypal(t.store);
    await t.asAdmin("POST", "/api/admin/v1/codes", { codes: "WAIT0001" });
    const o = await t.call("POST", "/api/v1/invite-orders", { email: "w@example.com", client_request_id: "order0009", locale: "en" });
    // PayPal has not marked it approved yet (still PAYER_ACTION_REQUIRED).
    const back = await t.call("GET", `/api/v1/paypal/return?order=${o.body.order_id}&token=PP1`);
    const target = new URL(back.location!, "https://buckyos.ai");
    assertEquals(target.pathname, "/plaza/");
    assertEquals(target.searchParams.get("purchase"), "pending");
    assertEquals(target.searchParams.get("order"), o.body.order_id);
    const key = target.searchParams.get("key")!;
    const before = await t.call("GET", `/api/v1/invite-orders/${o.body.order_id}?key=${key}`);
    assertEquals(before.body.status, "pending");
    assertEquals(before.body.code, undefined);
    // Approved a moment later: the next check (the sweeper's, here the admin's) captures it and the page sees the code.
    t.pp.approve("PP1");
    await t.asAdmin("POST", `/api/admin/v1/orders/${o.body.order_id}/sync`);
    const after = await t.call("GET", `/api/v1/invite-orders/${o.body.order_id}?key=${key}`);
    assertEquals(after.body.status, "paid");
    assertEquals(after.body.code, "WAIT0001");
  } finally {
    await t.close();
  }
});

Deno.test("order: cancelling at PayPal gives the code back", async () => {
  const t = await setup();
  try {
    configurePaypal(t.store);
    await t.asAdmin("POST", "/api/admin/v1/codes", { codes: "ONLY0001" });
    const o = await t.call("POST", "/api/v1/invite-orders", { email: "c@example.com", client_request_id: "order0002", locale: "en" });
    assertEquals((await t.call("GET", "/api/v1/invite-sale")).body.state, "sold-out");
    const back = await t.call("GET", `/api/v1/paypal/cancel?order=${o.body.order_id}&token=PP1`);
    assertEquals(back.location, "/plaza/?purchase=cancelled#buy");
    assertEquals(t.store.get<{ state: string }>("SELECT state FROM invite_codes")!.state, "available");
    assertEquals((await t.call("GET", "/api/v1/invite-sale")).body.state, "low");
  } finally {
    await t.close();
  }
});

Deno.test("order: PayPal down at checkout saves nothing; retry works", async () => {
  const t = await setup();
  try {
    configurePaypal(t.store);
    await t.asAdmin("POST", "/api/admin/v1/codes", { codes: "ONLY0002" });
    t.pp.setFailCreate(true);
    const req = { email: "d@example.com", client_request_id: "order0003", locale: "en" };
    const failed = await t.call("POST", "/api/v1/invite-orders", req);
    assertEquals(failed.status, 502);
    assertEquals(t.store.all("SELECT * FROM invite_orders").length, 0);
    assertEquals(t.store.get<{ state: string }>("SELECT state FROM invite_codes")!.state, "available");
    t.pp.setFailCreate(false);
    assertEquals((await t.call("POST", "/api/v1/invite-orders", req)).status, 201);
  } finally {
    await t.close();
  }
});

Deno.test("order: hold runs out, then a late approval is charged only if a code is left", async () => {
  const t = await setup();
  try {
    configurePaypal(t.store);
    await t.asAdmin("POST", "/api/admin/v1/codes", { codes: "LATE0001" });
    const o = await t.call("POST", "/api/v1/invite-orders", { email: "e@example.com", client_request_id: "order0004", locale: "en" });
    await t.svc.sweep(Date.now() + 31 * 60_000);
    assertEquals(t.svc.order(o.body.order_id)!.status, "expired");
    assertEquals(t.store.get<{ state: string }>("SELECT state FROM invite_codes")!.state, "available");

    // Someone else buys the last code meanwhile.
    const other = await t.call("POST", "/api/v1/invite-orders", { email: "f@example.com", client_request_id: "order0005", locale: "en" });
    assertEquals(other.status, 201);
    t.pp.approve("PP1");
    const back = await t.call("GET", `/api/v1/paypal/return?order=${o.body.order_id}&token=PP1`);
    assertEquals(new URL(back.location!, "https://buckyos.ai").searchParams.get("purchase"), "failed");
    assertEquals(t.pp.calls.filter((c) => c.endsWith("/capture")).length, 0);

    // The other buyer cancels; now the late approval can be served.
    await t.call("GET", `/api/v1/paypal/cancel?order=${other.body.order_id}`);
    const retry = await t.call("GET", `/api/v1/paypal/return?order=${o.body.order_id}&token=PP1`);
    assertEquals(new URL(retry.location!, "https://buckyos.ai").searchParams.get("purchase"), "done");
    assertEquals(t.svc.order(o.body.order_id)!.code, "LATE0001");
  } finally {
    await t.close();
  }
});

Deno.test("order: the sweeper captures an approval whose buyer never came back", async () => {
  const t = await setup();
  try {
    configurePaypal(t.store);
    await t.asAdmin("POST", "/api/admin/v1/codes", { codes: "SWEP0001" });
    const o = await t.call("POST", "/api/v1/invite-orders", { email: "g@example.com", client_request_id: "order0006", locale: "en" });
    t.pp.approve("PP1");
    await t.svc.sweep(Date.now() + 2 * 60_000);
    assertEquals(t.svc.order(o.body.order_id)!.status, "paid");
    assertEquals(t.store.all("SELECT * FROM outbox").length, 1);
  } finally {
    await t.close();
  }
});

Deno.test("waitlist: grant a code from the pool", async () => {
  const t = await setup();
  try {
    const r = await t.call("POST", "/api/v1/requests", { type: "waitlist", client_request_id: "wait00001", message: "photos", email: "w@example.com", locale: "en" });
    assertEquals((await t.asAdmin("POST", `/api/admin/v1/requests/${r.body.id}/grant-invite`)).body.error, "no_codes");
    await t.asAdmin("POST", "/api/admin/v1/codes", { codes: "GIFT0001" });
    const g = await t.asAdmin("POST", `/api/admin/v1/requests/${r.body.id}/grant-invite`);
    assertEquals(g.body.code, "GIFT0001");
    assertEquals((await t.asAdmin("POST", `/api/admin/v1/requests/${r.body.id}/grant-invite`)).body.error, "already_granted");
    const mail = t.store.get<{ subject: string; body: string }>("SELECT * FROM outbox")!;
    assertEquals(mail.subject, "Your BuckyOS invite code");
    assertMatch(mail.body, /GIFT0001/);
  } finally {
    await t.close();
  }
});

Deno.test("settings: secrets never leave, empty keeps, '-' clears", async () => {
  const t = await setup();
  try {
    configurePaypal(t.store);
    const s = await t.asAdmin("GET", "/api/admin/v1/settings");
    assertEquals(s.body.paypal.client_secret, "set");
    await t.asAdmin("PUT", "/api/admin/v1/settings", { paypal: { client_id: "cid", client_secret: "" }, sale: { price_cents: 1290 } });
    assertEquals((await t.asAdmin("POST", "/api/admin/v1/settings/paypal-test")).body.ok, true);
    assertEquals((await t.call("GET", "/api/v1/invite-sale")).body.price_usd, 12.9);
    await t.asAdmin("PUT", "/api/admin/v1/settings", { paypal: { client_secret: "-" } });
    assertEquals((await t.asAdmin("GET", "/api/admin/v1/settings")).body.paypal.client_secret, "");
    assertEquals((await t.call("GET", "/api/v1/invite-sale")).body.state, "paused");
  } finally {
    await t.close();
  }
});

Deno.test("development: stand-in checkout pays without PayPal", async () => {
  const t = await setup({ dev: true });
  try {
    assertEquals((await t.call("GET", "/api/admin/v1/session")).body.user_id, "dev-admin");
    await t.asAdmin("POST", "/api/admin/v1/codes", { codes: "DEVC0001" });
    const o = await t.call("POST", "/api/v1/invite-orders", { email: "h@example.com", client_request_id: "order0007", locale: "en" });
    assertMatch(o.body.checkout_url, /\/api\/v1\/dev\/checkout\?order=O-/);
    const url = await t.svc.devPay(o.body.order_id, true);
    assertMatch(url, /purchase=done/);
    assertEquals(t.svc.order(o.body.order_id)!.status, "paid");
  } finally {
    await t.close();
  }
});
