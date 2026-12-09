// `pnpm dev` / `pnpm preview`: run the real site server (script-host/main.ts) in development mode next to Vite and
// send /api/* to it, so the forms, the invite sale and the admin pages (/admin/) work locally against the same code
// that ships. Development mode skips the Zone sign-in (you are "Dev admin") and, until PayPal credentials are saved
// in the admin settings, replaces PayPal with a stand-in checkout page. Data lives in .dev-site-data/.
// Needs `deno` on PATH, or its path in DENO.
import { spawn } from 'node:child_process'
import http from 'node:http'
import net from 'node:net'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))

const freePort = () =>
  new Promise((resolve, reject) => {
    const srv = net.createServer()
    srv.once('error', reject)
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address()
      srv.close(() => resolve(port))
    })
  })

function startBackend(log) {
  const state = { port: 0, ready: null, proc: null, failed: '' }
  state.ready = (async () => {
    state.port = await freePort()
    const deno = process.env.DENO || 'deno'
    const proc = spawn(deno, ['run', '--allow-net', '--allow-env', '--allow-read', '--allow-write', 'main.ts'], {
      cwd: `${root}script-host`,
      env: { ...process.env, SITE_DEV: '1', BUCKYOS_SERVICE_PORT: String(state.port), SITE_DATA_DIR: `${root}.dev-site-data` },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    state.proc = proc
    proc.stdout.on('data', (d) => log(String(d).trimEnd()))
    proc.stderr.on('data', (d) => log(String(d).trimEnd()))
    proc.on('error', (e) => {
      state.failed = e.code === 'ENOENT' ? `deno not found (install Deno or set DENO)` : e.message
      log(`[site-api] ${state.failed}`)
    })
    proc.on('exit', (code) => {
      if (code !== null && code !== 0 && !state.failed) state.failed = `site server exited with ${code}`
    })
    // Wait until it accepts connections.
    for (let i = 0; i < 100 && !state.failed; i++) {
      const ok = await new Promise((r) => {
        const s = net.connect(state.port, '127.0.0.1', () => (s.destroy(), r(true)))
        s.on('error', () => r(false))
      })
      if (ok) return
      await new Promise((r) => setTimeout(r, 150))
    }
  })()
  return state
}

function middleware(state) {
  return async (req, res, next) => {
    if (!req.url?.startsWith('/api/') && req.url !== '/api') return next()
    await state.ready
    if (state.failed) {
      res.statusCode = 503
      res.setHeader('content-type', 'application/json')
      return res.end(JSON.stringify({ error: 'dev_backend_unavailable', detail: state.failed }))
    }
    const headers = { ...req.headers, 'x-forwarded-host': req.headers.host ?? '', 'x-forwarded-proto': 'http' }
    const upstream = http.request(
      { host: '127.0.0.1', port: state.port, method: req.method, path: req.url, headers },
      (up) => {
        res.writeHead(up.statusCode ?? 502, up.headers)
        up.pipe(res)
      },
    )
    upstream.on('error', (e) => {
      res.statusCode = 502
      res.end(JSON.stringify({ error: 'dev_backend_error', detail: e.message }))
    })
    req.pipe(upstream)
  }
}

/** @returns {import('vite').Plugin} */
export function devApi() {
  const attach = (server) => {
    const state = startBackend((line) => server.config.logger.info(line, { timestamp: true }))
    server.middlewares.use(middleware(state))
    const stop = () => state.proc?.kill()
    server.httpServer?.once('close', stop)
    process.once('exit', stop)
  }
  return {
    name: 'buckyos-site-dev-api',
    apply: 'serve',
    configureServer: attach,
    configurePreviewServer: attach,
  }
}
