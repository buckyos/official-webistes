// What the site does with its data: take messages, sell and hand out invite codes, keep the outbox moving. Used by
// both the public API (doc/site-api.md) and the admin API.

import { inviteCodeLetter, type Letter, mailReady, replyLetter, sendMail } from "./mail.ts";
import { Paypal, PAYPAL_BASE, PaypalError, type PaypalOrder } from "./paypal.ts";
import { loadSettings, type Settings } from "./settings.ts";
import {
  type CodeRow,
  type OrderRow,
  type OrderStatus,
  type OutboxRow,
  type ReplyRow,
  REQUEST_TYPES,
  type RequestRow,
  type RequestType,
  type Store,
} from "./store.ts";
import { CLIENT_REQUEST_ID, firstOfNextMonth, HttpError, isEmail, iso, monthStart, newId, newKey, sameSecret, str } from "./util.ts";

export type SaleState = "plenty" | "low" | "sold-out" | "paused";

export interface ServiceOptions {
  /** Local development: no Zone, a stand-in checkout page instead of PayPal when PayPal is not set up. */
  dev: boolean;
  /** Overrides the PayPal API address (tests point it at a fake). */
  paypalBaseUrl?: string;
}

const EMAIL_REQUIRED = new Set<RequestType>(["enterprise", "waitlist", "work"]);
const HELD: OrderStatus[] = ["created", "pending"];
const MAX_PENDING_PER_EMAIL = 3;

export class SiteService {
  private paypalClient: { key: string; client: Paypal } | null = null;

  constructor(readonly store: Store, readonly options: ServiceOptions) {}

  settings(): Settings {
    return loadSettings(this.store);
  }

  paypal(s = this.settings()): Paypal | null {
    if (!s.paypal.client_id || !s.paypal.client_secret) return null;
    const baseUrl = this.options.paypalBaseUrl ?? PAYPAL_BASE[s.paypal.env];
    const key = `${baseUrl}|${s.paypal.client_id}|${s.paypal.client_secret}`;
    if (this.paypalClient?.key !== key) {
      this.paypalClient = { key, client: new Paypal({ baseUrl, clientId: s.paypal.client_id, clientSecret: s.paypal.client_secret }) };
    }
    return this.paypalClient.client;
  }

  /** The site's public address for links that leave it (PayPal return pages, emails). */
  publicBase(request?: Request): string {
    if (this.options.dev && request) {
      const url = new URL(request.url);
      const host = request.headers.get("x-forwarded-host") ?? url.host;
      const proto = request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "");
      return `${proto}://${host}`;
    }
    return this.settings().site.public_url;
  }

  // ---------- Messages to the team ----------

  createRequest(body: Record<string, unknown>): { created: boolean; id: string; key: string } {
    const type = body.type as RequestType;
    if (!REQUEST_TYPES.includes(type)) throw new HttpError(400, "bad_type");
    const rid = str(body.client_request_id, 100);
    if (!CLIENT_REQUEST_ID.test(rid)) throw new HttpError(400, "missing_client_request_id");
    const message = str(body.message).trim();
    if (type !== "uninstall" && !message) throw new HttpError(400, "empty_message");
    const email = str(body.email, 254).trim();
    if (EMAIL_REQUIRED.has(type) ? !isEmail(email) : email !== "" && !isEmail(email)) throw new HttpError(400, "bad_email");
    const fields: Record<string, string> = {};
    if (body.fields && typeof body.fields === "object" && !Array.isArray(body.fields)) {
      for (const [k, v] of Object.entries(body.fields as Record<string, unknown>).slice(0, 30)) {
        if (/^[a-z_]{1,40}$/.test(k) && typeof v === "string") fields[k] = v.slice(0, 2000);
      }
    }
    const locale = body.locale === "zh" ? "zh" : "en";
    const page = str(body.page, 300);

    return this.store.tx(() => {
      const existing = this.store.get<RequestRow>("SELECT * FROM requests WHERE client_request_id=?", rid);
      if (existing) return { created: false, id: existing.id, key: existing.key };
      const now = Date.now();
      const id = this.uniqueId("R", "requests");
      const key = newKey();
      this.store.run(
        `INSERT INTO requests(id,key,client_request_id,type,status,message,email,fields,locale,page,created_at,updated_at)
         VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`,
        id, key, rid, type, "received", message, email, JSON.stringify(fields), locale, page, now, now,
      );
      return { created: true, id, key };
    });
  }

  publicRequest(id: string, key: string) {
    const r = this.store.get<RequestRow>("SELECT * FROM requests WHERE id=?", id);
    if (!r || !sameSecret(r.key, key)) return null;
    const replies = this.store.all<ReplyRow>("SELECT * FROM replies WHERE request_id=? ORDER BY id", id);
    return {
      id: r.id,
      type: r.type,
      created_at: iso(r.created_at),
      status: r.status,
      message: r.message,
      replies: replies.map((x) => ({ author: x.author, created_at: iso(x.created_at), body: x.body })),
    };
  }

  private uniqueId(prefix: string, table: "requests" | "invite_orders"): string {
    for (;;) {
      const id = newId(prefix);
      if (!this.store.get(`SELECT 1 FROM ${table} WHERE id=?`, id)) return id;
    }
  }

  // ---------- Invite code sale ----------

  private heldOrSoldThisMonth(now = Date.now()): number {
    const sold = this.store.get<{ n: number }>(
      "SELECT COUNT(*) AS n FROM invite_orders WHERE status IN ('paid','refunded') AND paid_at>=?",
      monthStart(now),
    )!.n;
    const held = this.store.get<{ n: number }>(
      `SELECT COUNT(*) AS n FROM invite_orders WHERE status IN (${HELD.map(() => "?").join(",")})`,
      ...HELD,
    )!.n;
    return sold + held;
  }

  /** Codes that can still be bought this month. */
  saleRoom(s = this.settings(), now = Date.now()): number {
    const free = this.store.get<{ n: number }>("SELECT COUNT(*) AS n FROM invite_codes WHERE state='available'")!.n;
    return Math.max(0, Math.min(free, s.sale.monthly_limit - this.heldOrSoldThisMonth(now)));
  }

  saleInfo(now = Date.now()) {
    const s = this.settings();
    const open = s.sale.enabled && (this.paypal(s) !== null || this.options.dev);
    const room = this.saleRoom(s, now);
    const state: SaleState = !open ? "paused" : room <= 0 ? "sold-out" : room <= s.sale.low_threshold ? "low" : "plenty";
    return {
      state,
      price_usd: s.sale.price_cents / 100,
      credits_usd: s.sale.credits_usd,
      ...(state === "sold-out" ? { next_batch: s.sale.next_batch || firstOfNextMonth(now) } : {}),
    };
  }

  plazaUrl(locale: string, result: string, order?: OrderRow): string {
    const q = new URLSearchParams({ purchase: result });
    // The Plaza page reads the order back with these to show the code (or keep checking while PayPal confirms).
    if (order && (result === "done" || result === "pending" || result === "unfilled")) {
      q.set("order", order.id);
      q.set("key", order.key);
    }
    return `${locale === "zh" ? "/zh" : ""}/plaza/?${q}#buy`;
  }

  /** Where a buyer should go for an order that already exists: back to an open checkout, or to the outcome. */
  private orderUrl(o: OrderRow): string {
    if (HELD.includes(o.status) && o.checkout_url) return o.checkout_url;
    return this.resultUrl(o);
  }

  /** The outcome on the Plaza. A buyer back from checkout whose payment is still being confirmed waits there,
   * never at the checkout again. */
  private resultUrl(o: OrderRow): string {
    const result = o.status === "paid"
      ? "done"
      : HELD.includes(o.status)
      ? "pending"
      : o.status === "unfilled"
      ? "unfilled"
      : o.status === "cancelled"
      ? "cancelled"
      : "failed";
    return this.plazaUrl(o.locale, result, o);
  }

  async createOrder(body: Record<string, unknown>, request: Request): Promise<{ created: boolean; order_id: string; checkout_url: string }> {
    const rid = str(body.client_request_id, 100);
    if (!CLIENT_REQUEST_ID.test(rid)) throw new HttpError(400, "missing_client_request_id");
    const email = str(body.email, 254).trim();
    if (!isEmail(email)) throw new HttpError(400, "bad_email");
    const locale = body.locale === "zh" ? "zh" : "en";
    const s = this.settings();
    const paypal = this.paypal(s);
    if (!s.sale.enabled || (!paypal && !this.options.dev)) throw new HttpError(409, "sale_paused");

    const now = Date.now();
    const { order, created } = this.store.tx(() => {
      const existing = this.store.get<OrderRow>("SELECT * FROM invite_orders WHERE client_request_id=?", rid);
      if (existing) return { order: existing, created: false };
      const pending = this.store.get<{ n: number }>(
        "SELECT COUNT(*) AS n FROM invite_orders WHERE email=? AND status IN ('created','pending')",
        email,
      )!.n;
      if (pending >= MAX_PENDING_PER_EMAIL) throw new HttpError(429, "too_many_pending");
      if (this.saleRoom(s, now) <= 0) {
        throw new HttpError(409, "sold_out", { next_batch: s.sale.next_batch || firstOfNextMonth(now) });
      }
      const code = this.store.get<CodeRow>("SELECT * FROM invite_codes WHERE state='available' ORDER BY added_at, code LIMIT 1")!;
      const id = this.uniqueId("O", "invite_orders");
      this.store.run(
        `INSERT INTO invite_orders(id,key,client_request_id,email,locale,status,amount_cents,currency,code,provider,created_at,updated_at,hold_until)
         VALUES(?,?,?,?,?,'created',?,?,?,?,?,?,?)`,
        id, newKey(), rid, email, locale, s.sale.price_cents, s.sale.currency, code.code, paypal ? "paypal" : "dev", now, now,
        now + s.sale.hold_minutes * 60_000,
      );
      this.store.run("UPDATE invite_codes SET state='reserved', order_id=?, assigned_at=? WHERE code=?", id, now, code.code);
      return { order: this.store.get<OrderRow>("SELECT * FROM invite_orders WHERE id=?", id)!, created: true };
    });
    if (!created) return { created: false, order_id: order.id, checkout_url: this.orderUrl(order) };

    const base = this.publicBase(request);
    let providerId: string;
    let checkout: string;
    try {
      if (paypal) {
        const p = await paypal.createOrder({
          orderId: order.id,
          amountCents: order.amount_cents,
          currency: order.currency,
          description: locale === "zh" ? "BuckyOS 邀请码" : "BuckyOS invite code",
          returnUrl: `${base}/api/v1/paypal/return?order=${order.id}`,
          cancelUrl: `${base}/api/v1/paypal/cancel?order=${order.id}`,
          locale,
        });
        providerId = p.id;
        checkout = p.approveUrl;
      } else {
        providerId = `DEV-${order.id}`;
        checkout = `${base}/api/v1/dev/checkout?order=${order.id}`;
      }
    } catch (e) {
      // Nothing was charged: forget the order so a retry with the same id starts over.
      this.store.tx(() => {
        this.store.run("DELETE FROM invite_orders WHERE id=?", order.id);
        this.store.run("UPDATE invite_codes SET state='available', order_id=NULL, assigned_at=NULL WHERE code=?", order.code);
      });
      console.error(`[sale] could not create the PayPal order for ${order.id}: ${e instanceof Error ? e.message : e}`);
      throw new HttpError(502, "checkout_unavailable");
    }
    this.store.run(
      "UPDATE invite_orders SET status='pending', provider_order_id=?, checkout_url=?, provider_status='CREATED', updated_at=? WHERE id=?",
      providerId, checkout, Date.now(), order.id,
    );
    return { created: true, order_id: order.id, checkout_url: checkout };
  }

  order(id: string): OrderRow | undefined {
    return this.store.get<OrderRow>("SELECT * FROM invite_orders WHERE id=?", id);
  }

  publicOrder(id: string, key: string) {
    const o = this.order(id);
    if (!o || !sameSecret(o.key, key)) return null;
    return {
      order_id: o.id,
      status: o.status,
      email: o.email,
      created_at: iso(o.created_at),
      ...(o.status === "paid" ? { code: o.code } : {}),
    };
  }

  /** The buyer is back from PayPal having approved: capture, then send them to the Plaza with the result. */
  async paypalReturn(orderId: string, token: string | null): Promise<string> {
    const o = this.order(orderId);
    if (!o) return this.plazaUrl("en", "failed");
    if (token && o.provider_order_id && token !== o.provider_order_id) return this.plazaUrl(o.locale, "failed");
    const after = await this.sync(o);
    return this.resultUrl(after);
  }

  paypalCancel(orderId: string): string {
    const o = this.order(orderId);
    if (!o) return this.plazaUrl("en", "cancelled");
    if (HELD.includes(o.status)) this.release(o, "cancelled", "buyer cancelled at checkout");
    return this.plazaUrl(o.locale, "cancelled");
  }

  /** Development stand-in for PayPal's approval: pay or cancel. */
  async devPay(orderId: string, pay: boolean): Promise<string> {
    const o = this.order(orderId);
    if (!o || o.provider !== "dev") return this.plazaUrl("en", "failed");
    if (!pay) return this.paypalCancel(orderId);
    if (HELD.includes(o.status) || o.status === "expired") {
      this.finishPaid(o, { id: o.provider_order_id ?? "", status: "COMPLETED", approveUrl: "", capture: {
        id: `DEVCAP-${o.id}`, status: "COMPLETED", amount: (o.amount_cents / 100).toFixed(2), currency: o.currency,
      } });
    }
    return this.resultUrl(this.order(orderId)!);
  }

  private release(o: OrderRow, status: OrderStatus, error: string) {
    this.store.tx(() => {
      this.store.run("UPDATE invite_orders SET status=?, error=?, updated_at=? WHERE id=?", status, error, Date.now(), o.id);
      if (o.code) {
        this.store.run(
          "UPDATE invite_codes SET state='available', order_id=NULL, assigned_at=NULL WHERE code=? AND state='reserved' AND order_id=?",
          o.code, o.id,
        );
      }
    });
  }

  /** Holds a free code again for an order whose hold ran out; false when none is left. */
  private rehold(o: OrderRow): boolean {
    return this.store.tx(() => {
      const c = this.store.get<CodeRow>("SELECT * FROM invite_codes WHERE state='available' ORDER BY added_at, code LIMIT 1");
      if (!c) return false;
      const now = Date.now();
      this.store.run("UPDATE invite_codes SET state='reserved', order_id=?, assigned_at=? WHERE code=?", o.id, now, c.code);
      this.store.run(
        "UPDATE invite_orders SET status='pending', code=?, hold_until=?, error='', updated_at=? WHERE id=?",
        c.code, now + 10 * 60_000, now, o.id,
      );
      return true;
    });
  }

  /**
   * Brings an order in line with PayPal: captures it if the buyer approved, records a completed payment, lets it go
   * when it was voided or held too long.
   */
  async sync(o: OrderRow, now = Date.now()): Promise<OrderRow> {
    if (o.provider !== "paypal" || !o.provider_order_id) return o;
    if (!HELD.includes(o.status) && o.status !== "expired") return o;
    const paypal = this.paypal();
    if (!paypal) return o;
    let p: PaypalOrder;
    try {
      p = await paypal.getOrder(o.provider_order_id);
      if (p.status === "APPROVED") {
        // Approved after its hold ran out: charge only if a code can be held for it again.
        if (o.status === "expired" && !this.rehold(o)) return this.order(o.id)!;
        p = await paypal.capture(o.provider_order_id, o.id);
      }
    } catch (e) {
      const declined = e instanceof PaypalError && /DECLINED|INSTRUMENT|PAYER_CANNOT_PAY|COMPLIANCE/.test(e.issue);
      if (declined) {
        this.release(o, "failed", e.issue);
        return this.order(o.id)!;
      }
      console.error(`[sale] PayPal check of ${o.id} failed: ${e instanceof Error ? e.message : e}`);
      return o;
    }
    this.store.run("UPDATE invite_orders SET provider_status=?, updated_at=? WHERE id=?", p.capture?.status ?? p.status, Date.now(), o.id);
    if (p.status === "COMPLETED" && p.capture?.status === "COMPLETED") {
      this.finishPaid(o, p);
    } else if (p.capture?.status === "PENDING") {
      // PayPal is still clearing the payment (rare): keep the code for a week while it does.
      this.store.run("UPDATE invite_orders SET hold_until=? WHERE id=? AND status IN ('created','pending')", Date.now() + 7 * 86400_000, o.id);
    } else if (p.status === "VOIDED" || (p.capture && ["DECLINED", "FAILED"].includes(p.capture.status))) {
      this.release(o, "failed", `PayPal ${p.capture?.status ?? p.status}`);
    } else if (now > o.hold_until && HELD.includes(o.status)) {
      this.release(o, "expired", "not paid in time");
    }
    return this.order(o.id)!;
  }

  private finishPaid(o: OrderRow, p: PaypalOrder) {
    const expected = (o.amount_cents / 100).toFixed(2);
    const now = Date.now();
    const outcome = this.store.tx(() => {
      const cur = this.order(o.id)!;
      if (cur.status === "paid" || cur.status === "unfilled" || cur.status === "refunded") return null;
      const amountOk = p.capture?.amount === expected && p.capture?.currency === cur.currency;
      let code = cur.code;
      const held = code
        ? this.store.get<CodeRow>("SELECT * FROM invite_codes WHERE code=? AND state='reserved' AND order_id=?", code, cur.id)
        : undefined;
      if (!held) {
        // The hold ran out before the buyer paid: take another code if one is left.
        const next = this.store.get<CodeRow>("SELECT * FROM invite_codes WHERE state='available' ORDER BY added_at, code LIMIT 1");
        code = next?.code ?? null;
      }
      if (!code || !amountOk) {
        this.store.run(
          "UPDATE invite_orders SET status='unfilled', code=NULL, provider_capture_id=?, paid_at=?, error=?, updated_at=? WHERE id=?",
          p.capture?.id ?? "", now, !code ? "paid but no code was left: refund it" : `amount ${p.capture?.amount} ${p.capture?.currency} does not match`, now, cur.id,
        );
        if (held) this.store.run("UPDATE invite_codes SET state='available', order_id=NULL, assigned_at=NULL WHERE code=?", held.code);
        return null;
      }
      this.store.run("UPDATE invite_codes SET state='sold', order_id=?, assigned_at=? WHERE code=?", cur.id, now, code);
      this.store.run(
        "UPDATE invite_orders SET status='paid', code=?, provider_capture_id=?, provider_status='COMPLETED', paid_at=?, error='', updated_at=? WHERE id=?",
        code, p.capture?.id ?? "", now, now, cur.id,
      );
      return { ...cur, code };
    });
    if (outcome) {
      this.enqueue("invite_code", outcome.id, outcome.locale, inviteCodeLetter({
        locale: outcome.locale, email: outcome.email, code: outcome.code!, base: this.publicBase(), ref: outcome.id, bought: true,
      }));
    }
  }

  /** Orders worth asking PayPal about now: waiting at least a minute, or past their hold. */
  async sweep(now = Date.now()) {
    const due = this.store.all<OrderRow>(
      "SELECT * FROM invite_orders WHERE status IN ('created','pending') AND (updated_at<? OR hold_until<?) ORDER BY created_at LIMIT 50",
      now - 60_000, now,
    );
    for (const o of due) {
      if (o.provider === "paypal") await this.sync(o, now);
      else if (now > o.hold_until) this.release(o, "expired", "not paid in time");
      else this.store.run("UPDATE invite_orders SET updated_at=? WHERE id=?", now, o.id);
    }
    // A 'created' order whose PayPal call never finished (the process stopped midway).
    for (const o of this.store.all<OrderRow>("SELECT * FROM invite_orders WHERE status='created' AND created_at<?", now - 10 * 60_000)) {
      this.release(o, "failed", "checkout was never opened");
    }
    await this.flushOutbox();
  }

  // ---------- Codes handed out by the team ----------

  grantInvite(requestId: string, admin: string): { code: string } {
    const r = this.store.get<RequestRow>("SELECT * FROM requests WHERE id=?", requestId);
    if (!r) throw new HttpError(404, "not_found");
    if (r.invite_code) throw new HttpError(409, "already_granted");
    if (!isEmail(r.email)) throw new HttpError(400, "no_email");
    const now = Date.now();
    const code = this.store.tx(() => {
      const c = this.store.get<CodeRow>("SELECT * FROM invite_codes WHERE state='available' ORDER BY added_at, code LIMIT 1");
      if (!c) throw new HttpError(409, "no_codes");
      this.store.run("UPDATE invite_codes SET state='granted', request_id=?, assigned_at=? WHERE code=?", r.id, now, c.code);
      this.store.run("UPDATE requests SET invite_code=?, status='answered', updated_at=? WHERE id=?", c.code, now, r.id);
      return c.code;
    });
    this.store.audit(admin, "grant_invite", r.id, code);
    this.enqueue("invite_code", r.id, r.locale, inviteCodeLetter({
      locale: r.locale, email: r.email, code, base: this.publicBase(), ref: r.id, bought: false,
    }));
    return { code };
  }

  addReply(requestId: string, body: string, admin: string, notify: boolean) {
    const r = this.store.get<RequestRow>("SELECT * FROM requests WHERE id=?", requestId);
    if (!r) throw new HttpError(404, "not_found");
    const text = body.trim().slice(0, 20000);
    if (!text) throw new HttpError(400, "empty_reply");
    const s = this.settings();
    const author = r.locale === "zh" ? s.site.reply_author_zh : s.site.reply_author_en;
    const now = Date.now();
    this.store.tx(() => {
      this.store.run("INSERT INTO replies(request_id,author,body,admin_user,created_at) VALUES(?,?,?,?,?)", r.id, author, text, admin, now);
      this.store.run("UPDATE requests SET status='answered', updated_at=? WHERE id=?", now, r.id);
    });
    this.store.audit(admin, "reply", r.id, notify ? "notified" : "");
    if (notify && isEmail(r.email)) {
      this.enqueue("reply", r.id, r.locale, replyLetter({ locale: r.locale, email: r.email, id: r.id, key: r.key, body: text, base: this.publicBase() }));
    }
  }

  // ---------- Outbox ----------

  enqueue(kind: string, ref: string, locale: string, letter: Letter) {
    this.store.run(
      "INSERT INTO outbox(kind,ref,to_email,locale,subject,body,created_at) VALUES(?,?,?,?,?,?,?)",
      kind, ref, letter.to, locale, letter.subject, letter.body, Date.now(),
    );
  }

  async sendOutbox(id: number, by: string): Promise<OutboxRow> {
    const row = this.store.get<OutboxRow>("SELECT * FROM outbox WHERE id=?", id);
    if (!row) throw new HttpError(404, "not_found");
    if (row.status === "sent") return row;
    const mail = this.settings().mail;
    if (!mailReady(mail)) throw new HttpError(409, "mail_not_configured");
    try {
      await sendMail(mail, { to: row.to_email, subject: row.subject, body: row.body });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      this.store.run(
        "UPDATE outbox SET attempts=attempts+1, last_error=?, next_attempt_at=? WHERE id=?",
        msg.slice(0, 500), Date.now() + Math.min(6 * 3600_000, 60_000 * 2 ** Math.min(row.attempts, 8)), id,
      );
      throw new HttpError(502, "send_failed", { detail: msg.slice(0, 300) });
    }
    this.store.run("UPDATE outbox SET status='sent', sent_at=?, sent_by=?, attempts=attempts+1, last_error='' WHERE id=?", Date.now(), by, id);
    return this.store.get<OutboxRow>("SELECT * FROM outbox WHERE id=?", id)!;
  }

  async flushOutbox() {
    const mail = this.settings().mail;
    if (!mail.auto_send || !mailReady(mail)) return;
    const due = this.store.all<OutboxRow>(
      "SELECT * FROM outbox WHERE status='pending' AND next_attempt_at<=? AND attempts<10 ORDER BY id LIMIT 20",
      Date.now(),
    );
    for (const row of due) {
      try {
        await this.sendOutbox(row.id, "auto");
      } catch (e) {
        console.error(`[mail] outbox ${row.id} not sent: ${e instanceof HttpError ? e.extra.detail ?? e.code : e}`);
      }
    }
  }
}
