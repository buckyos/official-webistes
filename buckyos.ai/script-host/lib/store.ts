// The site's own data: messages sent to the team, invite codes and their orders, emails waiting to go out, settings
// and a log of what admins did. One SQLite file in the app's data directory, which BuckyOS keeps across upgrades.

import { DatabaseSync } from "node:sqlite";

export type RequestType = "support" | "uninstall" | "enterprise" | "waitlist" | "work";
export const REQUEST_TYPES: RequestType[] = ["support", "uninstall", "enterprise", "waitlist", "work"];
export type RequestStatus = "received" | "answered" | "closed";
export type CodeState = "available" | "reserved" | "sold" | "granted" | "void";
/**
 * created: a code is held and the PayPal order is being made; pending: waiting for the buyer at PayPal;
 * paid: captured, the code is theirs; cancelled / expired / failed: no money taken, the code went back;
 * unfilled: money taken but no code was left (an admin refunds it); refunded: marked refunded by an admin.
 */
export type OrderStatus = "created" | "pending" | "paid" | "cancelled" | "expired" | "failed" | "unfilled" | "refunded";

export interface RequestRow {
  id: string;
  key: string;
  client_request_id: string;
  type: RequestType;
  status: RequestStatus;
  message: string;
  email: string;
  fields: string;
  locale: string;
  page: string;
  note: string;
  invite_code: string | null;
  created_at: number;
  updated_at: number;
}

export interface ReplyRow {
  id: number;
  request_id: string;
  author: string;
  body: string;
  admin_user: string;
  created_at: number;
}

export interface CodeRow {
  code: string;
  state: CodeState;
  batch: string;
  order_id: string | null;
  request_id: string | null;
  note: string;
  added_by: string;
  added_at: number;
  assigned_at: number | null;
}

export interface OrderRow {
  id: string;
  key: string;
  client_request_id: string;
  email: string;
  locale: string;
  status: OrderStatus;
  amount_cents: number;
  currency: string;
  code: string | null;
  provider: string;
  provider_order_id: string | null;
  provider_capture_id: string | null;
  provider_status: string;
  checkout_url: string;
  error: string;
  note: string;
  created_at: number;
  updated_at: number;
  hold_until: number;
  paid_at: number | null;
}

export interface OutboxRow {
  id: number;
  kind: string;
  ref: string;
  to_email: string;
  locale: string;
  subject: string;
  body: string;
  status: "pending" | "sent" | "dismissed";
  attempts: number;
  last_error: string;
  next_attempt_at: number;
  created_at: number;
  sent_at: number | null;
  sent_by: string;
}

const SCHEMA = `
PRAGMA journal_mode=WAL;
PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS requests(
  id TEXT PRIMARY KEY,
  key TEXT NOT NULL,
  client_request_id TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'received',
  message TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  fields TEXT NOT NULL DEFAULT '{}',
  locale TEXT NOT NULL DEFAULT 'en',
  page TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  invite_code TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS requests_by_type ON requests(type, status, created_at);
CREATE TABLE IF NOT EXISTS replies(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  request_id TEXT NOT NULL REFERENCES requests(id),
  author TEXT NOT NULL,
  body TEXT NOT NULL,
  admin_user TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS replies_by_request ON replies(request_id, id);
CREATE TABLE IF NOT EXISTS invite_codes(
  code TEXT PRIMARY KEY,
  state TEXT NOT NULL DEFAULT 'available',
  batch TEXT NOT NULL DEFAULT '',
  order_id TEXT,
  request_id TEXT,
  note TEXT NOT NULL DEFAULT '',
  added_by TEXT NOT NULL DEFAULT '',
  added_at INTEGER NOT NULL,
  assigned_at INTEGER
);
CREATE INDEX IF NOT EXISTS codes_by_state ON invite_codes(state, added_at);
CREATE TABLE IF NOT EXISTS invite_orders(
  id TEXT PRIMARY KEY,
  key TEXT NOT NULL,
  client_request_id TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  locale TEXT NOT NULL DEFAULT 'en',
  status TEXT NOT NULL,
  amount_cents INTEGER NOT NULL,
  currency TEXT NOT NULL,
  code TEXT,
  provider TEXT NOT NULL,
  provider_order_id TEXT UNIQUE,
  provider_capture_id TEXT,
  provider_status TEXT NOT NULL DEFAULT '',
  checkout_url TEXT NOT NULL DEFAULT '',
  error TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  hold_until INTEGER NOT NULL,
  paid_at INTEGER
);
CREATE INDEX IF NOT EXISTS orders_by_status ON invite_orders(status, created_at);
CREATE TABLE IF NOT EXISTS outbox(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL,
  ref TEXT NOT NULL DEFAULT '',
  to_email TEXT NOT NULL,
  locale TEXT NOT NULL DEFAULT 'en',
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT NOT NULL DEFAULT '',
  next_attempt_at INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  sent_at INTEGER,
  sent_by TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS outbox_by_status ON outbox(status, id);
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS audit(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at INTEGER NOT NULL,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  target TEXT NOT NULL DEFAULT '',
  detail TEXT NOT NULL DEFAULT ''
);
`;

type Param = string | number | null;

export class Store {
  readonly db: DatabaseSync;

  constructor(path: string) {
    this.db = new DatabaseSync(path);
    this.db.exec(SCHEMA);
  }

  close() {
    this.db.close();
  }

  all<T>(sql: string, ...params: Param[]): T[] {
    return this.db.prepare(sql).all(...params) as T[];
  }

  get<T>(sql: string, ...params: Param[]): T | undefined {
    return this.db.prepare(sql).get(...params) as T | undefined;
  }

  run(sql: string, ...params: Param[]): { changes: number; lastInsertRowid: number } {
    const r = this.db.prepare(sql).run(...params);
    return { changes: Number(r.changes), lastInsertRowid: Number(r.lastInsertRowid) };
  }

  /** Runs `fn` in one write transaction. Everything here is synchronous, so nothing else interleaves. */
  tx<T>(fn: () => T): T {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const out = fn();
      this.db.exec("COMMIT");
      return out;
    } catch (e) {
      this.db.exec("ROLLBACK");
      throw e;
    }
  }

  getSetting<T>(key: string): T | undefined {
    const row = this.get<{ value: string }>("SELECT value FROM settings WHERE key=?", key);
    if (!row) return undefined;
    try {
      return JSON.parse(row.value) as T;
    } catch {
      return undefined;
    }
  }

  setSetting(key: string, value: unknown) {
    this.run(
      "INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
      key,
      JSON.stringify(value),
    );
  }

  audit(actor: string, action: string, target = "", detail = "") {
    this.run("INSERT INTO audit(at,actor,action,target,detail) VALUES(?,?,?,?,?)", Date.now(), actor, action, target, detail);
  }
}
