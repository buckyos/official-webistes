// Settings the admin pages edit: the monthly invite sale, PayPal, outgoing mail and the site's public address.
// Secrets are stored as they are (the data directory is the app's own) and never sent back to the browser.

import type { Store } from "./store.ts";

export interface SaleSettings {
  /** Off: the site shows the sale as paused and takes no orders. */
  enabled: boolean;
  price_cents: number;
  currency: string;
  /** AI credits that come with an account, shown on the site. */
  credits_usd: number;
  /** Codes that can be sold in one calendar month (UTC). */
  monthly_limit: number;
  /** "Almost gone" from this many codes left. */
  low_threshold: number;
  /** Shown when sold out; empty means the first day of next month. `YYYY-MM-DD`. */
  next_batch: string;
  /** How long a code is held for a buyer who has not paid yet. */
  hold_minutes: number;
}

export interface PaypalSettings {
  env: "sandbox" | "live";
  client_id: string;
  client_secret: string;
}

/** Microsoft Graph `sendMail` with an app registration, the same way SN sends its mail. */
export interface MailSettings {
  provider: "none" | "graph";
  from: string;
  token_url: string;
  client_id: string;
  client_secret: string;
  scope: string;
  endpoint: string;
  /** Send queued mail on its own; otherwise an admin sends each one from the outbox. */
  auto_send: boolean;
}

export interface SiteSettings {
  /** Where PayPal sends buyers back and what email links point at. */
  public_url: string;
  /** Name shown on replies, per language. */
  reply_author_en: string;
  reply_author_zh: string;
}

export interface Settings {
  sale: SaleSettings;
  paypal: PaypalSettings;
  mail: MailSettings;
  site: SiteSettings;
}

export const DEFAULTS: Settings = {
  sale: {
    enabled: true,
    price_cents: 990,
    currency: "USD",
    credits_usd: 20,
    monthly_limit: 50,
    low_threshold: 5,
    next_batch: "",
    hold_minutes: 30,
  },
  paypal: { env: "sandbox", client_id: "", client_secret: "" },
  mail: {
    provider: "none",
    from: "",
    token_url: "",
    client_id: "",
    client_secret: "",
    scope: "https://graph.microsoft.com/.default",
    endpoint: "https://graph.microsoft.com",
    auto_send: false,
  },
  site: { public_url: "https://buckyos.ai", reply_author_en: "BuckyOS Support", reply_author_zh: "BuckyOS 支持" },
};

const SECRET = { paypal: ["client_secret"], mail: ["client_secret"] } as Record<string, string[]>;

export function loadSettings(store: Store): Settings {
  const out = structuredClone(DEFAULTS) as unknown as Record<string, Record<string, unknown>>;
  for (const section of Object.keys(DEFAULTS) as (keyof Settings)[]) {
    const saved = store.getSetting<Record<string, unknown>>(section) ?? {};
    for (const [k, v] of Object.entries(saved)) {
      if (k in out[section] && typeof v === typeof out[section][k]) out[section][k] = v;
    }
  }
  return out as unknown as Settings;
}

/** What the admin page sees: secrets replaced by whether they are set. */
export function publicSettings(s: Settings) {
  const view = structuredClone(s) as unknown as Record<string, Record<string, unknown>>;
  for (const [section, keys] of Object.entries(SECRET)) {
    for (const k of keys) view[section][k] = view[section][k] ? "set" : "";
  }
  return view;
}

const clampInt = (v: unknown, min: number, max: number, fallback: number) => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
};

/**
 * Merges an edit from the admin page into the saved settings. Unknown keys are ignored; a secret left empty keeps
 * the saved one (the page never has it), and `"-"` clears it.
 */
export function updateSettings(store: Store, patch: Record<string, unknown>): Settings {
  const cur = loadSettings(store);
  const p = (k: string) => (patch[k] && typeof patch[k] === "object" ? patch[k] as Record<string, unknown> : {});
  const text = (v: unknown, fallback: string, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : fallback);
  const secret = (v: unknown, fallback: string) =>
    typeof v !== "string" || v === "" || v === "set" ? fallback : v === "-" ? "" : v.trim();

  const sale = p("sale");
  const next: Settings = {
    sale: {
      enabled: typeof sale.enabled === "boolean" ? sale.enabled : cur.sale.enabled,
      price_cents: clampInt(sale.price_cents, 50, 100000, cur.sale.price_cents),
      currency: /^[A-Z]{3}$/.test(String(sale.currency ?? "")) ? String(sale.currency) : cur.sale.currency,
      credits_usd: clampInt(sale.credits_usd, 0, 10000, cur.sale.credits_usd),
      monthly_limit: clampInt(sale.monthly_limit, 0, 100000, cur.sale.monthly_limit),
      low_threshold: clampInt(sale.low_threshold, 0, 100000, cur.sale.low_threshold),
      next_batch: typeof sale.next_batch === "string" && (sale.next_batch === "" || /^\d{4}-\d{2}-\d{2}$/.test(sale.next_batch))
        ? sale.next_batch
        : cur.sale.next_batch,
      hold_minutes: clampInt(sale.hold_minutes, 5, 24 * 60, cur.sale.hold_minutes),
    },
    paypal: (() => {
      const q = p("paypal");
      return {
        env: q.env === "live" || q.env === "sandbox" ? q.env : cur.paypal.env,
        client_id: text(q.client_id, cur.paypal.client_id),
        client_secret: secret(q.client_secret, cur.paypal.client_secret),
      };
    })(),
    mail: (() => {
      const q = p("mail");
      return {
        provider: q.provider === "graph" || q.provider === "none" ? q.provider : cur.mail.provider,
        from: text(q.from, cur.mail.from),
        token_url: text(q.token_url, cur.mail.token_url),
        client_id: text(q.client_id, cur.mail.client_id),
        client_secret: secret(q.client_secret, cur.mail.client_secret),
        scope: text(q.scope, cur.mail.scope) || DEFAULTS.mail.scope,
        endpoint: text(q.endpoint, cur.mail.endpoint) || DEFAULTS.mail.endpoint,
        auto_send: typeof q.auto_send === "boolean" ? q.auto_send : cur.mail.auto_send,
      };
    })(),
    site: (() => {
      const q = p("site");
      const url = text(q.public_url, cur.site.public_url).replace(/\/+$/, "");
      return {
        public_url: /^https?:\/\/[^/\s]+$/.test(url) ? url : cur.site.public_url,
        reply_author_en: text(q.reply_author_en, cur.site.reply_author_en, 80) || DEFAULTS.site.reply_author_en,
        reply_author_zh: text(q.reply_author_zh, cur.site.reply_author_zh, 80) || DEFAULTS.site.reply_author_zh,
      };
    })(),
  };
  for (const section of Object.keys(next) as (keyof Settings)[]) store.setSetting(section, next[section]);
  return next;
}
