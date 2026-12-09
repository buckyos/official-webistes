// buckyos.ai as a BuckyOS script host app: the built Astro site from ./www, the site API under /api/v1
// (doc/site-api.md) and the admin API under /api/admin/v1 for the admin pages at /admin/.
//
// Environment (set by BuckyOS for script host apps; see buckyos sdk/app-script-host.md):
//   BUCKYOS_SERVICE_PORT    port to listen on
//   BUCKYOS_DATA_DIR        where site.sqlite lives (kept across upgrades)
//   BUCKYOS_HOST_GATEWAY    node gateway host, for verify-hub and control-panel (admin sign-in)
//   BUCKYOS_APP_ID, BUCKYOS_APP_INSTANCE_ID
// Local development: SITE_DEV=1 (no Zone sign-in, a stand-in checkout when PayPal is not set up), SITE_DATA_DIR.

import { serveDir } from "jsr:@std/http@1.1.4/file-server";
import { fileURLToPath } from "node:url";
import { adminApi } from "./lib/routes_admin.ts";
import { errorResponse, publicApi } from "./lib/routes_public.ts";
import { SiteService } from "./lib/service.ts";
import { Store } from "./lib/store.ts";
import type { AuthTarget } from "./lib/auth.ts";

const env = (name: string) => Deno.env.get(name)?.trim() || "";
const dev = env("SITE_DEV") === "1";

const dataDir = env("BUCKYOS_DATA_DIR") || env("SCRIPT_DATA_ROOT") || env("SITE_DATA_DIR") || ".site-data";
if (!env("BUCKYOS_DATA_DIR") && !env("SCRIPT_DATA_ROOT") && !dev) {
  console.warn(`[site] BUCKYOS_DATA_DIR is not set; keeping data in ${dataDir}`);
}
Deno.mkdirSync(dataDir, { recursive: true });
const store = new Store(`${dataDir}/site.sqlite`);
const svc = new SiteService(store, { dev, paypalBaseUrl: env("SITE_PAYPAL_BASE_URL") || undefined });

const appId = env("BUCKYOS_APP_ID");
const appInstanceId = env("BUCKYOS_APP_INSTANCE_ID");
const targets: AuthTarget[] = [];
if (appInstanceId) targets.push({ kind: "app", app_instance_id: appInstanceId });
// On buckyos.ai the root domain is Control Panel's, so a session made there belongs to it.
targets.push({ kind: "system", service_id: "control-panel" });
const adminOptions = {
  dev,
  appId,
  appInstanceId,
  auth: {
    kapiBase: env("SITE_KAPI_BASE") || `http://${env("BUCKYOS_HOST_GATEWAY") || "127.0.0.1"}:3180/kapi`,
    targets,
  },
};

const webRoot = new URL("./www/", import.meta.url);
let hasSite = false;
try {
  hasSite = Deno.statSync(new URL("index.html", webRoot)).isFile;
} catch {
  console.warn("[site] no ./www build: serving the API only");
}
const options = { fsRoot: fileURLToPath(webRoot), quiet: true };
const notFoundEn = hasSite ? await Deno.readFile(new URL("404.html", webRoot)) : new TextEncoder().encode("Not found");
const notFoundZh = hasSite ? await Deno.readFile(new URL("zh/404/index.html", webRoot)) : notFoundEn;

async function serveSite(request: Request, path: string): Promise<Response> {
  const response = hasSite ? await serveDir(request, options) : new Response(null, { status: 404 });
  if (response.status === 404) {
    await response.body?.cancel();
    const notFound = path === "/zh" || path.startsWith("/zh/") ? notFoundZh : notFoundEn;
    return new Response(request.method === "HEAD" ? null : notFound, {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" },
    });
  }
  const redirect = response.headers.get("location");
  if (redirect) {
    const target = new URL(redirect, request.url);
    return new Response(null, {
      status: response.status,
      headers: { Location: target.pathname.replace(/^\/+/, "/") + target.search },
    });
  }
  if (response.ok || response.status === 304) {
    response.headers.set("Cache-Control", path.startsWith("/_astro/") ? "public, max-age=31536000, immutable" : "no-cache");
    if (path === "/admin" || path.startsWith("/admin/") || path.startsWith("/zh/admin")) {
      response.headers.set("X-Robots-Tag", "noindex");
      response.headers.set("Referrer-Policy", "same-origin");
    }
  }
  return response;
}

Deno.serve({
  hostname: "0.0.0.0",
  port: Number(env("BUCKYOS_SERVICE_PORT") || "3000"),
  onListen: ({ port }) => console.log(`[site] listening on ${port}${dev ? " (development)" : ""}, data in ${dataDir}`),
}, async (request, info) => {
  const url = new URL(request.url);
  const path = url.pathname;
  if (path === "/api" || path.startsWith("/api/")) {
    try {
      const res = path.startsWith("/api/admin/v1/")
        ? await adminApi(svc, adminOptions, request, url)
        : await publicApi(svc, request, url, info);
      return res ?? Response.json({ error: "not_found" }, { status: 404, headers: { "Cache-Control": "no-store" } });
    } catch (e) {
      return errorResponse(e);
    }
  }
  return await serveSite(request, path);
});

// Orders waiting at PayPal, holds that ran out, and queued mail.
setInterval(() => {
  svc.sweep().catch((e) => console.error(`[site] sweep failed: ${e instanceof Error ? e.message : e}`));
}, 60_000);
