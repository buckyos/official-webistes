// The invite-code sale (doc/site-api.md, "邀请码限量出售"): every [data-sale-status] element and the buy form show
// the live stock state and price; buying creates an order and sends the browser to the checkout page the API returns.
// Back from checkout (?purchase=…&order=…&key=…), the order is read to show the code, and read again while PayPal
// is still confirming.

import { usdPrice } from '../data/invite'
import { api } from './requests'

type SaleState = 'plenty' | 'low' | 'sold-out' | 'paused'
const STATES: SaleState[] = ['plenty', 'low', 'sold-out', 'paused']
const TIMEOUT_MS = 15000
const POLL_MS = 5000
const POLL_FOR_MS = 5 * 60_000

interface SaleInfo {
  state: SaleState
  next_batch?: string
  price_usd?: number
  credits_usd?: number
}

interface OrderView {
  order_id: string
  status: string
  code?: string
}

/** Price and credits wherever the page mentions them, from the live answer. */
function showPrices(info: SaleInfo) {
  if (typeof info.price_usd === 'number' && info.price_usd > 0)
    for (const el of document.querySelectorAll<HTMLElement>('[data-price]')) el.textContent = usdPrice(info.price_usd)
  if (typeof info.credits_usd === 'number' && info.credits_usd > 0)
    for (const el of document.querySelectorAll<HTMLElement>('[data-credits]')) el.textContent = usdPrice(info.credits_usd)
}

async function readOrder(id: string, key: string): Promise<OrderView | null> {
  try {
    const res = await fetch(api(`/v1/invite-orders/${encodeURIComponent(id)}?key=${encodeURIComponent(key)}`), {
      headers: { accept: 'application/json' },
      cache: 'no-store',
    })
    return res.ok ? ((await res.json()) as OrderView) : null
  } catch {
    return null
  }
}

let pending: Promise<SaleInfo | null> | null = null

/** The live stock, fetched once per page. Null when the API cannot be reached: the built-in state stays. */
export function saleInfo(): Promise<SaleInfo | null> {
  pending ??= (async () => {
    try {
      // On the dev server, ?sale=low or ?sale=sold-out in the page address previews the other states.
      const preview = import.meta.env.DEV ? new URLSearchParams(location.search).get('sale') : null
      const res = await fetch(api(`/v1/invite-sale${preview ? `?state=${encodeURIComponent(preview)}` : ''}`), {
        headers: { accept: 'application/json' },
      })
      if (!res.ok) return null
      const body = await res.json()
      return STATES.includes(body.state) ? (body as SaleInfo) : null
    } catch {
      return null
    }
  })()
  return pending
}

const lang = () => (document.documentElement.lang.startsWith('zh') ? 'zh' : 'en')

/** Status lines elsewhere on the page (the home page's Plaza block): a dot and a label. */
export function wireSaleStatus() {
  const els = document.querySelectorAll<HTMLElement>('[data-sale-status]')
  if (!els.length) return
  saleInfo().then((info) => {
    if (!info) return
    showPrices(info)
    for (const el of els) {
      const labels = JSON.parse(el.dataset.labels || '{}') as Record<string, string>
      const dots = JSON.parse(el.dataset.dots || '{}') as Record<string, string>
      el.querySelector<HTMLElement>('[data-sale-dot]')!.className = `dot ${dots[info.state]}`
      el.querySelector<HTMLElement>('[data-sale-label]')!.textContent = labels[info.state]
    }
  })
}

export function wireInviteSale() {
  const root = document.querySelector<HTMLElement>('[data-sale]')
  if (!root || root.dataset.wired) return
  root.dataset.wired = '1'
  const labels = JSON.parse(root.dataset.labels || '{}') as Record<string, string>
  const dots = JSON.parse(root.dataset.dots || '{}') as Record<string, string>
  const form = root.querySelector<HTMLFormElement>('[data-buy-form]')!
  const button = root.querySelector<HTMLButtonElement>('[data-buy]')!
  const note = root.querySelector<HTMLElement>('[data-buy-note]')!

  const show = (info: SaleInfo) => {
    root.dataset.state = info.state
    root.querySelector<HTMLElement>('[data-sale-dot]')!.className = `dot ${dots[info.state]}`
    root.querySelector<HTMLElement>('[data-sale-label]')!.textContent = labels[info.state]
    const sold = info.state === 'sold-out'
    button.disabled = sold || info.state === 'paused'
    root.querySelector<HTMLElement>('[data-sold-note]')!.hidden = !sold
    root.querySelector<HTMLElement>('[data-paused-note]')!.hidden = info.state !== 'paused'
    showPrices(info)
    // A calendar date (YYYY-MM-DD), shown as that day wherever the reader is.
    const next = info.next_batch ? new Date(`${info.next_batch.slice(0, 10)}T00:00:00Z`) : null
    const nextEl = root.querySelector<HTMLElement>('[data-next-batch]')!
    nextEl.hidden = !sold || !next || Number.isNaN(next.getTime())
    if (!nextEl.hidden)
      root.querySelector<HTMLElement>('[data-next-date]')!.textContent = new Intl.DateTimeFormat(
        lang() === 'zh' ? 'zh-CN' : 'en-US',
        { month: 'long', day: 'numeric', timeZone: 'UTC' },
      ).format(next!)
  }
  saleInfo().then((info) => {
    if (info) show(info)
  })
  void showPurchase(root)

  // One order id per attempt until the checkout opens, so a double click or a retry never makes two orders.
  let rid = (crypto.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`).replace(/-/g, '')
  let busy = false
  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    if (busy || button.disabled || !form.reportValidity()) return
    busy = true
    const label = button.textContent
    button.disabled = true
    button.textContent = button.dataset.sending || label
    note.hidden = true
    const fail = (why: 'refused' | 'tooMany' | 'unknown') => {
      busy = false
      button.disabled = false
      button.textContent = label
      note.hidden = false
      note.querySelector('[data-text]')!.textContent = note.dataset[why] || ''
    }

    const ctrl = new AbortController()
    const timer = window.setTimeout(() => ctrl.abort(), TIMEOUT_MS)
    try {
      const res = await fetch(api('/v1/invite-orders'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: String(new FormData(form).get('email') ?? ''), client_request_id: rid, locale: lang() }),
        signal: ctrl.signal,
      })
      const body = await res.json().catch(() => ({}))
      if (res.ok && typeof body.checkout_url === 'string') {
        location.assign(body.checkout_url)
        return
      }
      if (res.status === 409 && (body.error === 'sold_out' || body.error === 'sale_paused')) {
        busy = false
        button.disabled = false
        button.textContent = label
        show(body.error === 'sold_out' ? { state: 'sold-out', next_batch: body.next_batch } : { state: 'paused' })
        return
      }
      // Too many orders from one place in a short while is a "try again later", not a bad address.
      fail(body.error === 'too_many_pending' ? 'tooMany' : res.status >= 400 && res.status < 500 && res.status !== 429 ? 'refused' : 'unknown')
    } catch {
      fail('unknown')
    } finally {
      window.clearTimeout(timer)
    }
  })
}

/** The outcome of a checkout the buyer just came back from. */
async function showPurchase(root: HTMLElement) {
  const q = new URLSearchParams(location.search)
  let result = q.get('purchase') ?? ''
  if (!['done', 'pending', 'unfilled', 'failed', 'cancelled'].includes(result)) return
  const reveal = (r: string) => {
    for (const el of root.querySelectorAll<HTMLElement>('[data-purchase]')) el.hidden = el.dataset.purchase !== r
  }
  reveal(result)
  const id = q.get('order')
  const key = q.get('key')
  if (!id || !key || (result !== 'done' && result !== 'pending')) return

  const showCode = (code: string) => {
    root.querySelector<HTMLElement>('[data-code]')!.textContent = code
    for (const el of root.querySelectorAll<HTMLElement>('[data-code-line]')) el.hidden = false
    root.querySelector<HTMLElement>('[data-paid-text]')!.hidden = true
    const copy = root.querySelector<HTMLButtonElement>('[data-copy-code]')!
    const label = copy.textContent
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(code)
        copy.textContent = copy.dataset.copied || label
        window.setTimeout(() => (copy.textContent = label), 1500)
      } catch {
        // The code is selectable on its own.
      }
    }
  }

  const until = Date.now() + POLL_FOR_MS
  for (;;) {
    const o = await readOrder(id, key)
    if (o?.status === 'paid') {
      if (result !== 'done') reveal((result = 'done'))
      if (o.code) showCode(o.code)
      return
    }
    if (o && o.status === 'unfilled') return reveal('unfilled')
    if (o && !['created', 'pending'].includes(o.status)) return reveal('failed')
    // Still confirming (or the answer did not arrive): look again for a while; the email follows either way.
    if (Date.now() > until) return
    await new Promise((r) => window.setTimeout(r, POLL_MS))
  }
}
