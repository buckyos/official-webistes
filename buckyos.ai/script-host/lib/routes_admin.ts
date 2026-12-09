// The admin API under /api/admin/v1, for the admin pages (/admin/). Every call except /config needs the session of
// an administrator of this Zone (see auth.ts).

import { type AdminIdentity, authenticate, AuthError, type ZoneAuthConfig } from "./auth.ts";
import { mailReady, sendMail } from "./mail.ts";
import type { SiteService } from "./service.ts";
import { publicSettings, updateSettings } from "./settings.ts";
import type { CodeRow, OrderRow, OutboxRow, ReplyRow, RequestRow } from "./store.ts";
import { REQUEST_TYPES } from "./store.ts";
import { HttpError, isEmail, iso, json, readJson, str } from "./util.ts";

export interface AdminOptions {
  dev: boolean;
  auth: ZoneAuthConfig;
  appId: string;
  appInstanceId: string;
}

const DEV_ADMIN: AdminIdentity = { user_id: "dev-admin", show_name: "Dev admin", user_type: "admin" };

const requestView = (r: RequestRow, replies?: ReplyRow[]) => ({
  id: r.id,
  type: r.type,
  status: r.status,
  message: r.message,
  email: r.email,
  fields: (() => {
    try {
      return JSON.parse(r.fields);
    } catch {
      return {};
    }
  })(),
  locale: r.locale,
  page: r.page,
  note: r.note,
  invite_code: r.invite_code,
  created_at: iso(r.created_at),
  updated_at: iso(r.updated_at),
  ...(replies
    ? { replies: replies.map((x) => ({ id: x.id, author: x.author, body: x.body, admin_user: x.admin_user, created_at: iso(x.created_at) })) }
    : {}),
});

const orderView = (o: OrderRow) => ({
  id: o.id,
  email: o.email,
  locale: o.locale,
  status: o.status,
  amount: (o.amount_cents / 100).toFixed(2),
  currency: o.currency,
  code: o.code,
  provider: o.provider,
  provider_order_id: o.provider_order_id,
  provider_capture_id: o.provider_capture_id,
  provider_status: o.provider_status,
  error: o.error,
  note: o.note,
  created_at: iso(o.created_at),
  updated_at: iso(o.updated_at),
  hold_until: iso(o.hold_until),
  paid_at: iso(o.paid_at),
});

const codeView = (c: CodeRow) => ({
  code: c.code,
  state: c.state,
  batch: c.batch,
  order_id: c.order_id,
  request_id: c.request_id,
  note: c.note,
  added_by: c.added_by,
  added_at: iso(c.added_at),
  assigned_at: iso(c.assigned_at),
});

const outboxView = (x: OutboxRow) => ({
  id: x.id,
  kind: x.kind,
  ref: x.ref,
  to: x.to_email,
  locale: x.locale,
  subject: x.subject,
  body: x.body,
  status: x.status,
  attempts: x.attempts,
  last_error: x.last_error,
  created_at: iso(x.created_at),
  sent_at: iso(x.sent_at),
  sent_by: x.sent_by,
});

const limitOf = (url: URL, max = 200) => Math.min(max, Math.max(1, Number(url.searchParams.get("limit")) || 50));
const offsetOf = (url: URL) => Math.max(0, Number(url.searchParams.get("offset")) || 0);
const like = (q: string) => `%${q.replace(/[%_\\]/g, (c) => `\\${c}`)}%`;

export async function adminApi(svc: SiteService, options: AdminOptions, request: Request, url: URL): Promise<Response | null> {
  const path = url.pathname.replace(/^\/api\/admin\/v1/, "");
  const method = request.method;
  const store = svc.store;

  if (method === "GET" && path === "/config") {
    return json({ dev: options.dev, app_id: options.appId, app_instance_id: options.appInstanceId });
  }

  let admin: AdminIdentity;
  try {
    admin = options.dev ? DEV_ADMIN : await authenticate(options.auth, request);
  } catch (e) {
    if (e instanceof AuthError) return json({ error: e.code }, e.status);
    throw e;
  }
  const actor = admin.user_id;

  if (method === "GET" && path === "/session") return json({ ...admin, dev: options.dev });

  if (method === "GET" && path === "/overview") {
    const byType = store.all<{ type: string; status: string; n: number }>(
      "SELECT type, status, COUNT(*) AS n FROM requests GROUP BY type, status",
    );
    const codes = store.all<{ state: string; n: number }>("SELECT state, COUNT(*) AS n FROM invite_codes GROUP BY state");
    const orders = store.all<{ status: string; n: number }>(
      "SELECT status, COUNT(*) AS n FROM invite_orders WHERE created_at>=? GROUP BY status",
      Date.now() - 31 * 86400_000,
    );
    const outbox = store.get<{ n: number }>("SELECT COUNT(*) AS n FROM outbox WHERE status='pending'")!.n;
    const s = svc.settings();
    return json({
      requests: byType,
      codes,
      orders_30d: orders,
      outbox_pending: outbox,
      sale: { ...svc.saleInfo(), room: svc.saleRoom(), monthly_limit: s.sale.monthly_limit, enabled: s.sale.enabled },
      paypal: { configured: Boolean(svc.paypal(s)), env: s.paypal.env },
      mail: { ready: mailReady(s.mail), auto_send: s.mail.auto_send },
    });
  }

  // ---------- Messages ----------

  if (method === "GET" && path === "/requests") {
    const where: string[] = [];
    const params: (string | number)[] = [];
    const type = url.searchParams.get("type");
    if (type && REQUEST_TYPES.includes(type as never)) {
      where.push("type=?");
      params.push(type);
    }
    const status = url.searchParams.get("status");
    if (status === "open") where.push("status='received'");
    else if (status === "received" || status === "answered" || status === "closed") {
      where.push("status=?");
      params.push(status);
    }
    const q = str(url.searchParams.get("q"), 200).trim();
    if (q) {
      where.push("(id LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\' OR message LIKE ? ESCAPE '\\')");
      params.push(like(q), like(q), like(q));
    }
    const sql = `FROM requests ${where.length ? `WHERE ${where.join(" AND ")}` : ""}`;
    const total = store.get<{ n: number }>(`SELECT COUNT(*) AS n ${sql}`, ...params)!.n;
    const rows = store.all<RequestRow & { replies: number }>(
      `SELECT *, (SELECT COUNT(*) FROM replies WHERE request_id=requests.id) AS replies ${sql} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      ...params, limitOf(url), offsetOf(url),
    );
    return json({ total, items: rows.map((r) => ({ ...requestView(r), message: r.message.slice(0, 280), reply_count: r.replies })) });
  }

  let m = path.match(/^\/requests\/([A-Z0-9-]{3,20})(?:\/([a-z-]+))?$/);
  if (m) {
    const [, id, action] = m;
    const r = store.get<RequestRow>("SELECT * FROM requests WHERE id=?", id);
    if (!r) return json({ error: "not_found" }, 404);
    if (method === "GET" && !action) {
      const replies = store.all<ReplyRow>("SELECT * FROM replies WHERE request_id=? ORDER BY id", id);
      const mails = store.all<OutboxRow>("SELECT * FROM outbox WHERE ref=? ORDER BY id", id);
      return json({ ...requestView(r, replies), key: r.key, outbox: mails.map(outboxView) });
    }
    if (method === "POST" && action === "reply") {
      const body = await readJson(request);
      svc.addReply(id, str(body.body), actor, body.notify === true);
      return json({ ok: true });
    }
    if (method === "POST" && action === "status") {
      const body = await readJson(request);
      const status = body.status;
      if (status !== "received" && status !== "answered" && status !== "closed") throw new HttpError(400, "bad_status");
      store.run("UPDATE requests SET status=?, updated_at=? WHERE id=?", status, Date.now(), id);
      store.audit(actor, "status", id, status);
      return json({ ok: true });
    }
    if (method === "POST" && action === "note") {
      const body = await readJson(request);
      store.run("UPDATE requests SET note=?, updated_at=? WHERE id=?", str(body.note, 5000), Date.now(), id);
      store.audit(actor, "note", id);
      return json({ ok: true });
    }
    if (method === "POST" && action === "grant-invite") {
      return json(svc.grantInvite(id, actor));
    }
  }

  // ---------- Invite codes ----------

  if (method === "GET" && path === "/codes") {
    const where: string[] = [];
    const params: string[] = [];
    const state = url.searchParams.get("state");
    if (state && ["available", "reserved", "sold", "granted", "void"].includes(state)) {
      where.push("state=?");
      params.push(state);
    }
    const q = str(url.searchParams.get("q"), 100).trim();
    if (q) {
      where.push("(code LIKE ? ESCAPE '\\' OR batch LIKE ? ESCAPE '\\' OR order_id LIKE ? ESCAPE '\\' OR request_id LIKE ? ESCAPE '\\')");
      params.push(like(q), like(q), like(q), like(q));
    }
    const sql = `FROM invite_codes ${where.length ? `WHERE ${where.join(" AND ")}` : ""}`;
    const total = store.get<{ n: number }>(`SELECT COUNT(*) AS n ${sql}`, ...params)!.n;
    const rows = store.all<CodeRow>(`SELECT * ${sql} ORDER BY added_at DESC, code LIMIT ? OFFSET ?`, ...params, limitOf(url, 500), offsetOf(url));
    return json({ total, items: rows.map(codeView) });
  }

  if (method === "POST" && path === "/codes") {
    const body = await readJson(request, 512 * 1024);
    const batch = str(body.batch, 80).trim();
    const lines = str(body.codes, 400_000).split(/[\s,;]+/).map((s) => s.trim()).filter(Boolean);
    let added = 0;
    let duplicates = 0;
    const invalid: string[] = [];
    const now = Date.now();
    store.tx(() => {
      for (const code of lines) {
        if (!/^[A-Za-z0-9_-]{4,64}$/.test(code)) {
          invalid.push(code.slice(0, 80));
          continue;
        }
        const r = store.run(
          "INSERT OR IGNORE INTO invite_codes(code,state,batch,added_by,added_at) VALUES(?,'available',?,?,?)",
          code, batch, actor, now,
        );
        if (r.changes) added++;
        else duplicates++;
      }
    });
    store.audit(actor, "import_codes", batch, `${added} added, ${duplicates} duplicates, ${invalid.length} invalid`);
    return json({ added, duplicates, invalid: invalid.slice(0, 50), invalid_count: invalid.length });
  }

  m = path.match(/^\/codes\/([A-Za-z0-9_-]{4,64})\/void$/);
  if (method === "POST" && m) {
    const r = store.run("UPDATE invite_codes SET state='void' WHERE code=? AND state='available'", m[1]);
    if (!r.changes) throw new HttpError(409, "not_available");
    store.audit(actor, "void_code", m[1]);
    return json({ ok: true });
  }

  // ---------- Orders ----------

  if (method === "GET" && path === "/orders") {
    const where: string[] = [];
    const params: string[] = [];
    const status = url.searchParams.get("status");
    if (status && ["created", "pending", "paid", "cancelled", "expired", "failed", "unfilled", "refunded"].includes(status)) {
      where.push("status=?");
      params.push(status);
    }
    const q = str(url.searchParams.get("q"), 100).trim();
    if (q) {
      where.push("(id LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\' OR code LIKE ? ESCAPE '\\' OR provider_order_id LIKE ? ESCAPE '\\')");
      params.push(like(q), like(q), like(q), like(q));
    }
    const sql = `FROM invite_orders ${where.length ? `WHERE ${where.join(" AND ")}` : ""}`;
    const total = store.get<{ n: number }>(`SELECT COUNT(*) AS n ${sql}`, ...params)!.n;
    const rows = store.all<OrderRow>(`SELECT * ${sql} ORDER BY created_at DESC LIMIT ? OFFSET ?`, ...params, limitOf(url), offsetOf(url));
    return json({ total, items: rows.map(orderView) });
  }

  m = path.match(/^\/orders\/([A-Z0-9-]{3,20})(?:\/([a-z-]+))?$/);
  if (m) {
    const [, id, action] = m;
    const o = svc.order(id);
    if (!o) return json({ error: "not_found" }, 404);
    if (method === "GET" && !action) {
      const mails = store.all<OutboxRow>("SELECT * FROM outbox WHERE ref=? ORDER BY id", id);
      return json({ ...orderView(o), outbox: mails.map(outboxView) });
    }
    if (method === "POST" && action === "sync") {
      const after = await svc.sync(o);
      store.audit(actor, "sync_order", id, after.status);
      return json(orderView(after));
    }
    if (method === "POST" && action === "refunded") {
      if (o.status !== "paid" && o.status !== "unfilled") throw new HttpError(409, "not_paid");
      const body = await readJson(request);
      const note = str(body.note, 2000);
      const now = Date.now();
      store.tx(() => {
        store.run("UPDATE invite_orders SET status='refunded', note=?, updated_at=? WHERE id=?", note, now, id);
        // The code was sold with this order; it is not handed out again.
        if (o.code) store.run("UPDATE invite_codes SET state='void', note=? WHERE code=? AND state='sold'", `refunded ${id}`, o.code);
      });
      store.audit(actor, "mark_refunded", id, note);
      return json({ ok: true });
    }
  }

  // ---------- Outbox ----------

  if (method === "GET" && path === "/outbox") {
    const status = url.searchParams.get("status");
    const rows = status === "pending" || status === "sent" || status === "dismissed"
      ? store.all<OutboxRow>("SELECT * FROM outbox WHERE status=? ORDER BY id DESC LIMIT ? OFFSET ?", status, limitOf(url), offsetOf(url))
      : store.all<OutboxRow>("SELECT * FROM outbox ORDER BY id DESC LIMIT ? OFFSET ?", limitOf(url), offsetOf(url));
    return json({ items: rows.map(outboxView), mail_ready: mailReady(svc.settings().mail) });
  }

  m = path.match(/^\/outbox\/(\d+)\/(send|sent|dismiss|restore)$/);
  if (method === "POST" && m) {
    const id = Number(m[1]);
    const row = store.get<OutboxRow>("SELECT * FROM outbox WHERE id=?", id);
    if (!row) return json({ error: "not_found" }, 404);
    if (m[2] === "send") return json(outboxView(await svc.sendOutbox(id, actor)));
    if (m[2] === "sent") store.run("UPDATE outbox SET status='sent', sent_at=?, sent_by=? WHERE id=?", Date.now(), actor, id);
    if (m[2] === "dismiss") store.run("UPDATE outbox SET status='dismissed' WHERE id=? AND status='pending'", id);
    if (m[2] === "restore") store.run("UPDATE outbox SET status='pending', attempts=0, next_attempt_at=0 WHERE id=? AND status='dismissed'", id);
    store.audit(actor, `outbox_${m[2]}`, String(id));
    return json(outboxView(store.get<OutboxRow>("SELECT * FROM outbox WHERE id=?", id)!));
  }

  // ---------- Settings ----------

  if (method === "GET" && path === "/settings") return json(publicSettings(svc.settings()));
  if (method === "PUT" && path === "/settings") {
    const next = updateSettings(store, await readJson(request));
    store.audit(actor, "settings");
    return json(publicSettings(next));
  }
  if (method === "POST" && path === "/settings/paypal-test") {
    const paypal = svc.paypal();
    if (!paypal) throw new HttpError(409, "paypal_not_configured");
    try {
      await paypal.accessToken();
    } catch (e) {
      throw new HttpError(502, "paypal_rejected", { detail: e instanceof Error ? e.message : String(e) });
    }
    return json({ ok: true, env: svc.settings().paypal.env });
  }
  if (method === "POST" && path === "/settings/mail-test") {
    const body = await readJson(request);
    const to = str(body.to, 254).trim();
    if (!isEmail(to)) throw new HttpError(400, "bad_email");
    const mail = svc.settings().mail;
    if (!mailReady(mail)) throw new HttpError(409, "mail_not_configured");
    try {
      await sendMail(mail, { to, subject: "BuckyOS site: test mail", body: `A test sent from the buckyos.ai admin pages by ${actor}.` });
    } catch (e) {
      throw new HttpError(502, "send_failed", { detail: e instanceof Error ? e.message : String(e) });
    }
    return json({ ok: true });
  }

  if (method === "GET" && path === "/audit") {
    const rows = store.all<{ id: number; at: number; actor: string; action: string; target: string; detail: string }>(
      "SELECT * FROM audit ORDER BY id DESC LIMIT ? OFFSET ?",
      limitOf(url), offsetOf(url),
    );
    return json({ items: rows.map((a) => ({ ...a, at: iso(a.at) })) });
  }

  return json({ error: "not_found" }, 404);
}
