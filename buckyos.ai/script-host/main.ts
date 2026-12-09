import { serveDir } from "jsr:@std/http@1.1.4/file-server";
import { fileURLToPath } from "node:url";

const webRoot = new URL("./www/", import.meta.url);
const options = { fsRoot: fileURLToPath(webRoot), quiet: true };
const notFoundEn = await Deno.readFile(new URL("404.html", webRoot));
const notFoundZh = await Deno.readFile(new URL("zh/404/index.html", webRoot));

Deno.serve({
  hostname: "0.0.0.0",
  port: Number(Deno.env.get("BUCKYOS_SERVICE_PORT") ?? "3000"),
}, async (request) => {
  const path = new URL(request.url).pathname;
  if (path === "/api" || path.startsWith("/api/")) {
    return Response.json({ error: "api_unavailable" }, {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }
  const response = await serveDir(request, options);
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
    response.headers.set("Cache-Control", path.startsWith("/_astro/")
      ? "public, max-age=31536000, immutable"
      : "no-cache");
  }
  return response;
});
