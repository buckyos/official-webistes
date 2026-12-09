// Dev-only stand-in for the site API described in doc/site-api.md, so the support, uninstall-feedback, waitlist and
// submission flows can be clicked through with `pnpm dev` / `pnpm preview`. Records live in memory and in
// .dev-api-data.json; nothing here is part of the built site.
import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const FILE = '.dev-api-data.json'
const TYPES = new Set(['support', 'uninstall', 'enterprise', 'waitlist', 'work'])

const load = () => {
  try {
    const db = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : {}
    return { records: {}, byRequestId: {}, sale: { stock: 12, low: 5, orders: {} }, ...db }
  } catch {
    return { records: {}, byRequestId: {}, sale: { stock: 12, low: 5, orders: {} } }
  }
}

const send = (res, status, body) => {
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(body))
}

const readBody = (req) =>
  new Promise((resolve, reject) => {
    let data = ''
    req.on('data', (c) => {
      data += c
      if (data.length > 64 * 1024) reject(new Error('too large'))
    })
    req.on('end', () => resolve(data))
    req.on('error', reject)
  })

const publicView = (r) => ({
  id: r.id,
  type: r.type,
  created_at: r.created_at,
  status: r.replies.length ? 'answered' : 'received',
  message: r.message,
  replies: r.replies,
})

function handler() {
  const db = load()
  const save = () => writeFileSync(FILE, JSON.stringify(db, null, 2))

  return async (req, res, next) => {
    const url = new URL(req.url, 'http://localhost')
    if (!url.pathname.startsWith('/api/v1/')) return next()

    // Failure path for manual testing: an API call with ?fail=1 answers 503, like a server that is down. (The forms
    // never add it; use it with curl, or intercept the request in the browser's dev tools.)
    if (url.searchParams.get('fail') === '1') return send(res, 503, { error: 'unavailable' })

    if (req.method === 'POST' && url.pathname === '/api/v1/requests') {
      let body
      try {
        body = JSON.parse(await readBody(req))
      } catch {
        return send(res, 400, { error: 'bad_json' })
      }
      const { type, email = '', message = '', fields = {}, client_request_id: rid, locale = 'en' } = body ?? {}
      if (!TYPES.has(type)) return send(res, 400, { error: 'bad_type' })
      if (typeof rid !== 'string' || rid.length < 8) return send(res, 400, { error: 'missing_client_request_id' })
      if (type !== 'uninstall' && !String(message).trim()) return send(res, 400, { error: 'empty_message' })
      if ((type === 'waitlist' || type === 'work' || type === 'enterprise') && !/^\S+@\S+\.\S+$/.test(email))
        return send(res, 400, { error: 'bad_email' })

      // Same client_request_id → same record: a double click or a retry never makes a second one.
      const existing = db.byRequestId[rid]
      if (existing) {
        const r = db.records[existing]
        return send(res, 200, { id: r.id, key: r.key, status: 'received', duplicate: true })
      }
      const id = `R-${Date.now().toString(36).toUpperCase()}`
      const key = randomBytes(12).toString('base64url')
      const record = { id, key, type, email, message: String(message), fields, locale, created_at: new Date().toISOString(), replies: [] }
      // Simulated team reply, so the record page can show one: a message containing "reply" gets an answer.
      if (/reply|回复/i.test(record.message))
        record.replies.push({ author: 'BuckyOS support', created_at: new Date().toISOString(), body: 'Thanks, we are looking into it. (dev mock reply)' })
      db.records[id] = record
      db.byRequestId[rid] = id
      save()
      return send(res, 201, { id, key, status: 'received' })
    }

    // Invite-code sale. Stock starts at 12 and "almost gone" begins at 5; ?state=low|sold-out on the status call
    // (the Plaza forwards ?sale=… from the page address on the dev server) previews a state without buying.
    const saleState = () => (db.sale.stock <= 0 ? 'sold-out' : db.sale.stock <= db.sale.low ? 'low' : 'plenty')
    const nextBatch = () => {
      const d = new Date()
      return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)).toISOString().slice(0, 10)
    }
    if (req.method === 'GET' && url.pathname === '/api/v1/invite-sale') {
      const forced = url.searchParams.get('state')
      const state = ['plenty', 'low', 'sold-out'].includes(forced) ? forced : saleState()
      return send(res, 200, { state, price_usd: 9.9, credits_usd: 20, ...(state === 'sold-out' ? { next_batch: nextBatch() } : {}) })
    }
    if (req.method === 'POST' && url.pathname === '/api/v1/invite-orders') {
      let body
      try {
        body = JSON.parse(await readBody(req))
      } catch {
        return send(res, 400, { error: 'bad_json' })
      }
      const { email = '', client_request_id: rid, locale = 'en' } = body ?? {}
      if (typeof rid !== 'string' || rid.length < 8) return send(res, 400, { error: 'missing_client_request_id' })
      if (!/^\S+@\S+\.\S+$/.test(email)) return send(res, 400, { error: 'bad_email' })
      const back = `${locale === 'zh' ? '/zh' : ''}/plaza/?purchase=done#buy`
      // Same client_request_id → same order; a real checkout would hold the code for this order until it is paid.
      if (db.sale.orders[rid]) return send(res, 200, { order_id: db.sale.orders[rid], checkout_url: back })
      if (saleState() === 'sold-out') return send(res, 409, { error: 'sold_out', next_batch: nextBatch() })
      db.sale.stock -= 1
      db.sale.orders[rid] = `O-${Date.now().toString(36).toUpperCase()}`
      save()
      // The mock skips the payment page and comes straight back as paid.
      return send(res, 201, { order_id: db.sale.orders[rid], checkout_url: back })
    }

    const m = url.pathname.match(/^\/api\/v1\/requests\/([A-Za-z0-9-]+)$/)
    if (req.method === 'GET' && m) {
      const r = db.records[m[1]]
      if (!r || r.key !== url.searchParams.get('key')) return send(res, 404, { error: 'not_found' })
      return send(res, 200, publicView(r))
    }

    return send(res, 404, { error: 'not_found' })
  }
}

/** @returns {import('vite').Plugin} */
export function devApi() {
  return {
    name: 'buckyos-site-dev-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(handler())
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler())
    },
  }
}
