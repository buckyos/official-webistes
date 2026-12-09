// PayPal Orders v2: create an order, send the buyer to approve it, capture it when they come back. The same calls
// sn-business makes in src/modules/payment/src/paypal.rs, written with fetch.

export const PAYPAL_BASE = {
  sandbox: "https://api-m.sandbox.paypal.com",
  live: "https://api-m.paypal.com",
} as const;

export interface PaypalConfig {
  baseUrl: string;
  clientId: string;
  clientSecret: string;
  timeoutMs?: number;
}

export interface PaypalOrder {
  id: string;
  /** CREATED, SAVED, APPROVED, VOIDED, COMPLETED, PAYER_ACTION_REQUIRED */
  status: string;
  approveUrl: string;
  /** The first capture, once there is one. */
  capture: { id: string; status: string; amount: string; currency: string } | null;
}

export class PaypalError extends Error {
  constructor(readonly status: number, readonly issue: string, message: string) {
    super(message);
  }
}

export class Paypal {
  private token: { value: string; until: number } | null = null;

  constructor(private config: PaypalConfig) {}

  get configured() {
    return Boolean(this.config.clientId && this.config.clientSecret);
  }

  private async fetch(path: string, init: RequestInit): Promise<Response> {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), this.config.timeoutMs ?? 30000);
    try {
      return await fetch(`${this.config.baseUrl}${path}`, { ...init, signal: ctrl.signal });
    } catch (e) {
      throw new PaypalError(0, "network", `PayPal unreachable: ${e instanceof Error ? e.message : e}`);
    } finally {
      clearTimeout(timer);
    }
  }

  async accessToken(): Promise<string> {
    if (this.token && this.token.until > Date.now()) return this.token.value;
    const res = await this.fetch("/v1/oauth2/token", {
      method: "POST",
      headers: {
        authorization: `Basic ${btoa(`${this.config.clientId}:${this.config.clientSecret}`)}`,
        "content-type": "application/x-www-form-urlencoded",
        accept: "application/json",
      },
      body: "grant_type=client_credentials",
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || typeof body.access_token !== "string") {
      throw new PaypalError(res.status, String(body.error ?? "auth_failed"), `PayPal sign-in failed: ${body.error_description ?? res.status}`);
    }
    const ttl = Number(body.expires_in ?? 300);
    this.token = { value: body.access_token, until: Date.now() + Math.max(30, ttl - 60) * 1000 };
    return body.access_token;
  }

  private async call(method: string, path: string, requestId: string | null, body?: unknown): Promise<Record<string, unknown>> {
    const headers: Record<string, string> = {
      authorization: `Bearer ${await this.accessToken()}`,
      "content-type": "application/json",
      accept: "application/json",
      prefer: "return=representation",
    };
    if (requestId) headers["paypal-request-id"] = requestId;
    const res = await this.fetch(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    const out = await res.json().catch(() => ({})) as Record<string, unknown>;
    if (!res.ok) {
      const details = Array.isArray(out.details) ? out.details as { issue?: string }[] : [];
      const issue = details[0]?.issue ?? String(out.name ?? "error");
      if (res.status === 401) this.token = null;
      throw new PaypalError(res.status, issue, `PayPal ${method} ${path} failed: ${res.status} ${issue}`);
    }
    return out;
  }

  async createOrder(input: {
    orderId: string;
    amountCents: number;
    currency: string;
    description: string;
    returnUrl: string;
    cancelUrl: string;
    locale: string;
  }): Promise<PaypalOrder> {
    const out = await this.call("POST", "/v2/checkout/orders", input.orderId, {
      intent: "CAPTURE",
      purchase_units: [{
        reference_id: input.orderId,
        custom_id: input.orderId,
        description: input.description,
        amount: { currency_code: input.currency, value: (input.amountCents / 100).toFixed(2) },
      }],
      payment_source: {
        paypal: {
          experience_context: {
            brand_name: "BuckyOS",
            locale: input.locale === "zh" ? "zh-CN" : "en-US",
            shipping_preference: "NO_SHIPPING",
            user_action: "PAY_NOW",
            return_url: input.returnUrl,
            cancel_url: input.cancelUrl,
          },
        },
      },
    });
    const order = parseOrder(out);
    if (!order.approveUrl) throw new PaypalError(502, "no_approve_link", "PayPal order has no approval link");
    return order;
  }

  async getOrder(id: string): Promise<PaypalOrder> {
    return parseOrder(await this.call("GET", `/v2/checkout/orders/${encodeURIComponent(id)}`, null));
  }

  /** Captures an approved order. Capturing one that was already captured answers with the order as it is. */
  async capture(id: string, orderId: string): Promise<PaypalOrder> {
    try {
      return parseOrder(await this.call("POST", `/v2/checkout/orders/${encodeURIComponent(id)}/capture`, `${orderId}-capture`));
    } catch (e) {
      if (e instanceof PaypalError && e.issue === "ORDER_ALREADY_CAPTURED") return this.getOrder(id);
      throw e;
    }
  }
}

function parseOrder(out: Record<string, unknown>): PaypalOrder {
  const links = Array.isArray(out.links) ? out.links as { rel?: string; href?: string }[] : [];
  const approve = links.find((l) => l.rel === "payer-action") ?? links.find((l) => l.rel === "approve");
  const units = Array.isArray(out.purchase_units) ? out.purchase_units as Record<string, unknown>[] : [];
  const payments = units[0]?.payments as { captures?: Record<string, unknown>[] } | undefined;
  const cap = payments?.captures?.[0];
  const amount = cap?.amount as { value?: string; currency_code?: string } | undefined;
  return {
    id: String(out.id ?? ""),
    status: String(out.status ?? ""),
    approveUrl: approve?.href ?? "",
    capture: cap
      ? { id: String(cap.id ?? ""), status: String(cap.status ?? ""), amount: String(amount?.value ?? ""), currency: String(amount?.currency_code ?? "") }
      : null,
  };
}
