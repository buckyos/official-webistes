// The invite-code sale (doc/site-api.md, "邀请码限量出售"): every [data-sale-status] element and the buy form show
// the live stock state; buying creates an order and sends the browser to the checkout page the API returns.

import { api } from './requests'

type SaleState = 'plenty' | 'low' | 'sold-out'
const STATES: SaleState[] = ['plenty', 'low', 'sold-out']
const TIMEOUT_MS = 15000

interface SaleInfo {
  state: SaleState
  next_batch?: string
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
    button.disabled = sold
    root.querySelector<HTMLElement>('[data-sold-note]')!.hidden = !sold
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
    if (!info) return
    show(info)
    const back = new URLSearchParams(location.search).get('purchase')
    if (back === 'done' || back === 'cancelled') {
      const note = root.querySelector<HTMLElement>(`[data-purchase="${back}"]`)
      if (note) note.hidden = false
    }
  })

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
    const fail = (refused: boolean) => {
      busy = false
      button.disabled = false
      button.textContent = label
      note.hidden = false
      note.querySelector('[data-text]')!.textContent = (refused ? note.dataset.refused : note.dataset.unknown) || ''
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
      if (res.status === 409 && body.error === 'sold_out') {
        busy = false
        button.disabled = false
        button.textContent = label
        show({ state: 'sold-out', next_batch: body.next_batch })
        return
      }
      fail(res.status >= 400 && res.status < 500)
    } catch {
      fail(false)
    } finally {
      window.clearTimeout(timer)
    }
  })
}
