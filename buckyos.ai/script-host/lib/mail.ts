// Outgoing mail. Every email the site owes someone (an invite code, a reply from the team) is first written to the
// outbox; it is sent through Microsoft Graph when that is configured, or by an admin by hand from the outbox page.

import type { MailSettings } from "./settings.ts";

export interface Letter {
  to: string;
  subject: string;
  body: string;
}

let cachedToken: { key: string; value: string; until: number } | null = null;

export function mailReady(m: MailSettings): boolean {
  return m.provider === "graph" && Boolean(m.from && m.token_url && m.client_id && m.client_secret);
}

async function graphToken(m: MailSettings): Promise<string> {
  const key = `${m.token_url}|${m.client_id}|${m.scope}`;
  if (cachedToken && cachedToken.key === key && cachedToken.until > Date.now()) return cachedToken.value;
  const res = await fetch(m.token_url, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: m.client_id, client_secret: m.client_secret, scope: m.scope }),
    signal: AbortSignal.timeout(20000),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || typeof body.access_token !== "string") {
    throw new Error(`mail sign-in failed: ${body.error_description ?? body.error ?? res.status}`);
  }
  cachedToken = { key, value: body.access_token, until: Date.now() + Math.max(60, Number(body.expires_in ?? 600) - 120) * 1000 };
  return body.access_token;
}

export async function sendMail(m: MailSettings, letter: Letter): Promise<void> {
  if (!mailReady(m)) throw new Error("mail is not configured");
  const token = await graphToken(m);
  const url = `${m.endpoint.replace(/\/+$/, "")}/v1.0/users/${encodeURIComponent(m.from)}/sendMail`;
  const res = await fetch(url, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({
      message: {
        subject: letter.subject,
        body: { contentType: "Text", content: letter.body },
        toRecipients: [{ emailAddress: { address: letter.to } }],
      },
      saveToSentItems: true,
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    if (res.status === 401) cachedToken = null;
    throw new Error(`sendMail failed: ${res.status} ${text.slice(0, 300)}`);
  }
}

// ---------- Letters ----------

const zh = (locale: string) => locale === "zh";
const prefix = (locale: string) => (zh(locale) ? "/zh" : "");

export function inviteCodeLetter(o: { locale: string; email: string; code: string; base: string; ref: string; bought: boolean }): Letter {
  const guide = `${o.base}${prefix(o.locale)}/guide/#activate`;
  const download = `${o.base}${prefix(o.locale)}/download/`;
  if (zh(o.locale)) {
    return {
      to: o.email,
      subject: "你的 BuckyOS 邀请码",
      body: [
        o.bought ? `感谢购买。订单号：${o.ref}` : "你已经从等候名单里排到了。",
        "",
        `邀请码：${o.code}`,
        "",
        "在电脑上安装 BuckyOS，激活时在「账号」这一步填入邀请码：",
        download,
        "",
        "激活的每一步怎么做，看这里：",
        guide,
        "",
        "邀请码只能用一次，请不要公开分享。",
        "— BuckyOS 团队",
      ].join("\n"),
    };
  }
  return {
    to: o.email,
    subject: "Your BuckyOS invite code",
    body: [
      o.bought ? `Thanks for your purchase. Order: ${o.ref}` : "Your turn on the waiting list has come.",
      "",
      `Invite code: ${o.code}`,
      "",
      "Install BuckyOS on your computer and enter the code in the Account step of activation:",
      download,
      "",
      "Every step of activation, explained:",
      guide,
      "",
      "A code works once. Please don't post it publicly.",
      "— The BuckyOS team",
    ].join("\n"),
  };
}

export function replyLetter(o: { locale: string; email: string; id: string; key: string; body: string; base: string }): Letter {
  const link = `${o.base}${prefix(o.locale)}/support/record/?id=${encodeURIComponent(o.id)}&key=${encodeURIComponent(o.key)}`;
  if (zh(o.locale)) {
    return {
      to: o.email,
      subject: `BuckyOS 回复了你的留言（${o.id}）`,
      body: [o.body, "", "查看完整记录、继续跟进：", link, "", "— BuckyOS 支持"].join("\n"),
    };
  }
  return {
    to: o.email,
    subject: `BuckyOS replied to your message (${o.id})`,
    body: [o.body, "", "See the whole conversation:", link, "", "— BuckyOS Support"].join("\n"),
  };
}
