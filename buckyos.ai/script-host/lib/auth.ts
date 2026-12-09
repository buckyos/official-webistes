// Who may use the admin pages: an administrator account of the Zone this site runs on.
//
// The admin page signs in with the BuckyOS SDK (the Zone's own login page) and sends its session token as
// `Authorization: Bearer …`. This server then asks the Zone, over kRPC on the node gateway:
//   1. verify-hub `verify_token`: the token is genuine, unexpired, and was issued for this site, either this app
//      instance or Control Panel (on buckyos.ai the root domain's session belongs to Control Panel);
//   2. control-panel `auth.current_identity` with that token: which account it speaks for and its type.
// Only an unrestricted session of an `admin` (or `root`) account gets in. Answers are cached for a minute.

export interface AdminIdentity {
  user_id: string;
  show_name: string;
  user_type: string;
}

export type AuthTarget = { kind: "app"; app_instance_id: string } | { kind: "system"; service_id: string };

export interface ZoneAuthConfig {
  /** `http://<host gateway>:3180/kapi` */
  kapiBase: string;
  targets: AuthTarget[];
}

export class AuthError extends Error {
  constructor(readonly status: 401 | 403 | 503, readonly code: string) {
    super(code);
  }
}

let seq = Math.floor(Math.random() * 1e6);

export async function krpc<T>(base: string, service: string, method: string, params: unknown, token?: string): Promise<T> {
  seq += 1;
  const res = await fetch(`${base}/${service}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ method, params, sys: token ? [seq, token] : [seq] }),
    signal: AbortSignal.timeout(10000),
  });
  if (res.status >= 500) throw new Error(`${service} answered ${res.status}`);
  const body = await res.json().catch(() => null) as { result?: T; error?: string; code?: string } | null;
  if (!body) throw new Error(`${service} answered ${res.status} without a body`);
  if (body.error !== undefined) throw new KrpcRejected(body.code ?? "", String(body.error));
  return body.result as T;
}

export class KrpcRejected extends Error {
  constructor(readonly code: string, message: string) {
    super(message);
  }
}

const ADMIN_TYPES = new Set(["admin", "root"]);
const cache = new Map<string, { at: number; identity: AdminIdentity | AuthError }>();
const CACHE_MS = 60_000;

export function bearer(request: Request): string | null {
  const m = request.headers.get("authorization")?.match(/^Bearer\s+([A-Za-z0-9._~+/=-]+)$/i);
  return m ? m[1] : null;
}

function claims(token: string): Record<string, unknown> | null {
  const part = token.split(".")[1];
  if (!part) return null;
  try {
    return JSON.parse(atob(part.replaceAll("-", "+").replaceAll("_", "/")));
  } catch {
    return null;
  }
}

async function check(config: ZoneAuthConfig, token: string): Promise<AdminIdentity> {
  let verified = false;
  for (const target of config.targets) {
    try {
      if (await krpc<boolean>(config.kapiBase, "verify-hub", "verify_token", { session_token: token, expected_target: target }) === true) {
        verified = true;
        break;
      }
    } catch (e) {
      if (!(e instanceof KrpcRejected)) throw e;
    }
  }
  if (!verified) throw new AuthError(401, "invalid_session");

  let identity: Record<string, unknown>;
  try {
    identity = await krpc<Record<string, unknown>>(config.kapiBase, "control-panel", "auth.current_identity", {}, token);
  } catch (e) {
    if (e instanceof KrpcRejected) throw new AuthError(401, "invalid_session");
    throw e;
  }
  const sub = claims(token)?.sub;
  if (identity?.kind !== "account" || typeof identity.user_id !== "string" || identity.user_id !== sub) {
    throw new AuthError(403, "not_an_account");
  }
  if (identity.restricted !== false || !ADMIN_TYPES.has(String(identity.user_type))) {
    throw new AuthError(403, "not_admin");
  }
  return {
    user_id: identity.user_id,
    show_name: typeof identity.show_name === "string" && identity.show_name ? identity.show_name : identity.user_id,
    user_type: String(identity.user_type),
  };
}

/** The admin behind a request, or an AuthError (401 no or bad session, 403 not an admin, 503 Zone unreachable). */
export async function authenticate(config: ZoneAuthConfig, request: Request): Promise<AdminIdentity> {
  const token = bearer(request);
  if (!token) throw new AuthError(401, "no_session");
  const now = Date.now();
  const hit = cache.get(token);
  if (hit && now - hit.at < CACHE_MS) {
    if (hit.identity instanceof AuthError) throw hit.identity;
    return hit.identity;
  }
  let identity: AdminIdentity | AuthError;
  try {
    identity = await check(config, token);
  } catch (e) {
    if (e instanceof AuthError) identity = e;
    else {
      console.error(`[admin] could not reach the Zone to check a session: ${e instanceof Error ? e.message : e}`);
      throw new AuthError(503, "zone_unreachable");
    }
  }
  if (cache.size > 500) cache.clear();
  cache.set(token, { at: now, identity });
  if (identity instanceof AuthError) throw identity;
  return identity;
}
