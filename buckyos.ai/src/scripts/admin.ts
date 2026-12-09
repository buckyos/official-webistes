// The site admin (/admin/) in the browser: sign-in through the BuckyOS SDK, then a hash-routed page per section
// against /api/admin/v1 (script-host/lib/routes_admin.ts). Every value from the server goes into the page as text,
// never as markup.

import { A, sections } from '../data/admin'
import type { Lang, Text } from '../i18n'
import { api, recordUrl } from './requests'

// deno-lint-ignore no-explicit-any
type J = Record<string, any>
type Sdk = typeof import('buckyos/browser')
type Kid = Node | string | number | null | undefined | false | Kid[]

const API = api('/admin/v1')
const TIMEOUT_MS = 20000
const PAGE = 50

let lang: Lang = 'en'
let dev = false
let sdk: Sdk | null = null
let seq = 0
let main: HTMLElement
let ui: {
  gate: HTMLElement
  gateText: HTMLElement
  gateActions: HTMLElement
  signin: HTMLButtonElement
  retry: HTMLButtonElement
  switchAcc: HTMLButtonElement
  app: HTMLElement
  who: HTMLElement
  user: HTMLElement
  signout: HTMLButtonElement
  langLink: HTMLAnchorElement
}

const filters: Record<string, { status: string; q: string }> = {}

// ---------- Text and DOM ----------

const t = (c: Text, vars?: Record<string, string | number>) => {
  let s = c[lang]
  for (const [k, v] of Object.entries(vars ?? {})) s = s.split(`{${k}}`).join(String(v))
  return s
}

const text = (key: string): string | null => {
  const c = (A as Record<string, Text>)[key]
  return c ? t(c) : null
}

function append(el: Node, kids: Kid[]) {
  for (const k of kids) {
    if (k == null || k === false) continue
    if (Array.isArray(k)) append(el, k)
    else el.appendChild(typeof k === 'object' ? k : document.createTextNode(String(k)))
  }
}

/** An element; `on` holds listeners, `value`/`checked` are set as properties after the children (so a select keeps
 * its value), `true` makes an empty attribute and `false`/`null` leaves it out. */
function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs?: Record<string, unknown> | null,
  ...kids: Kid[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag)
  const props: [string, unknown][] = []
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v == null || v === false) continue
    if (k === 'on') {
      for (const [ev, fn] of Object.entries(v as Record<string, EventListener>)) el.addEventListener(ev, fn)
    } else if (k === 'value' || k === 'checked') props.push([k, v])
    else el.setAttribute(k, v === true ? '' : String(v))
  }
  append(el, kids)
  for (const [k, v] of props) (el as unknown as Record<string, unknown>)[k] = v
  return el
}

const btn = (label: string, cls = 'btn--secondary', on?: (e: Event) => void, attrs: Record<string, unknown> = {}) =>
  h('button', { type: 'button', class: `btn btn--sm ${cls}`, on: on ? { click: on } : null, ...attrs }, label)

const when = (iso: string | null | undefined) => {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleString(lang === 'zh' ? 'zh-CN' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' })
}

const qs = (o: Record<string, string | number | undefined>) =>
  new URLSearchParams(Object.entries(o).filter(([, v]) => v !== undefined && v !== '') as [string, string][]).toString()

const pill = (label: string, tone: '' | 'warn' | 'ok' | 'bad' = '') =>
  h('span', { class: `adm-pill${tone ? ` adm-pill--${tone}` : ''}` }, label)

const kv = (pairs: [string, Kid][]) =>
  h('dl', { class: 'adm-kv' }, pairs.filter(([, v]) => v !== '' && v != null && v !== false).map(([k, v]) => [h('dt', null, k), h('dd', null, v)]))

const note = (msg: Kid, tone: 'error' | 'ok' | '' = '') => h('p', { class: `form-note${tone ? ` form-note--${tone}` : ''}` }, msg)

const empty = () => h('p', { class: 'adm-toast' }, t(A.empty))

const statusTone = (s: string): '' | 'warn' | 'ok' | 'bad' => (s === 'received' ? 'warn' : s === 'answered' ? 'ok' : '')
const orderTone = (s: string): '' | 'warn' | 'ok' | 'bad' =>
  s === 'paid' ? 'ok' : s === 'pending' || s === 'created' ? 'warn' : s === 'unfilled' || s === 'failed' ? 'bad' : ''

const go = (hash: string) => {
  if (location.hash === hash) void route()
  else location.hash = hash
}

/** A table whose rows open a page; the first cell also carries a real link for the keyboard. */
function table(heads: Text[], rows: HTMLTableRowElement[]) {
  return h('table', { class: 'adm-table' }, h('thead', null, h('tr', null, heads.map((x) => h('th', null, t(x))))), h('tbody', null, rows))
}

function linkRow(hash: string, cells: Kid[]) {
  const tr = h('tr', { 'data-href': hash, on: { click: (e: Event) => {
    if ((e.target as HTMLElement).closest('a,button,input')) return
    go(hash)
  } } }, cells.map((c) => h('td', null, c)))
  return tr
}

// ---------- API ----------

class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly detail?: string,
  ) {
    super(code)
  }
}

/** Signed out or not an admin: the gate is already showing, the view stops quietly. */
class AuthLost extends Error {}

const errText = (e: unknown): string => {
  if (e instanceof ApiError) {
    const known = text(`e_${e.code}`)
    return [known ?? `${t(A.error)} ${e.code}`, e.detail].filter(Boolean).join(' ')
  }
  return `${t(A.error)} ${e instanceof Error ? e.message : String(e)}`
}

async function token(): Promise<string | null> {
  if (dev) return 'dev'
  if (!sdk) return null
  // The SDK renews the session from the Zone's cookie when it is close to expiring.
  const info = await sdk.getAccountInfo()
  return info?.session_token ?? null
}

async function call<T = J>(method: string, path: string, body?: unknown): Promise<T> {
  const tok = await token()
  const ctrl = new AbortController()
  const timer = window.setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  let res: Response
  try {
    res = await fetch(API + path, {
      method,
      headers: {
        ...(tok ? { authorization: `Bearer ${tok}` } : {}),
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
      credentials: 'same-origin',
      signal: ctrl.signal,
    })
  } catch {
    throw new ApiError(0, 'offline')
  } finally {
    window.clearTimeout(timer)
  }
  let data: J = {}
  try {
    data = await res.json()
  } catch {
    // An empty or non-JSON answer: the status says enough.
  }
  if (res.ok) return data as T
  const code = typeof data.error === 'string' ? data.error : `http_${res.status}`
  if (res.status === 401) {
    // Signed in at the Zone, yet the site could not confirm the session: signing in again alone would loop.
    const zoneSaysYes = sdk ? (await sdk.getCurrentIdentity().catch(() => null))?.kind === 'account' : false
    if (zoneSaysYes) gate(`${t(A.sessionRejected)} (${code})`, ['switch', 'retry'])
    else gate(t(A.signInBody), ['signin'])
    throw new AuthLost()
  }
  if (res.status === 403) {
    await notAdminGate()
    throw new AuthLost()
  }
  throw new ApiError(res.status, code, typeof data.detail === 'string' ? data.detail : undefined)
}

/** Runs an action from a button: the button waits, the outcome shows in `out` next to it. */
async function act(button: HTMLButtonElement, out: HTMLElement | null, fn: () => Promise<unknown>, done?: string) {
  const label = button.textContent
  button.disabled = true
  if (out) out.textContent = t(A.sending)
  try {
    await fn()
    if (out) out.textContent = done ?? t(A.done)
  } catch (e) {
    if (e instanceof AuthLost) return
    if (out) out.textContent = errText(e)
  } finally {
    button.disabled = false
    button.textContent = label
  }
}

// ---------- Sign-in ----------

type GateButton = 'signin' | 'retry' | 'switch'

function gate(message: string, buttons: GateButton[]) {
  ui.app.hidden = true
  ui.gate.hidden = false
  ui.gateText.textContent = message
  ui.gateActions.hidden = buttons.length === 0
  ui.signin.hidden = !buttons.includes('signin')
  ui.retry.hidden = !buttons.includes('retry')
  ui.switchAcc.hidden = !buttons.includes('switch')
  ui.who.hidden = !buttons.includes('switch')
}

async function notAdminGate() {
  let name = ''
  try {
    const who = sdk ? await sdk.getCurrentIdentity() : null
    if (who?.kind === 'account') name = who.show_name || who.user_id
    else if (who?.kind === 'external') name = who.did
  } catch {
    // The name is only a courtesy.
  }
  ui.user.textContent = name
  gate(t(A.notAdmin), ['switch'])
}

/**
 * The page's session as the SDK sees it. On the site's own host the Zone gives a session for this app; where the
 * site holds the Zone's root domain the session may be the Desktop's (control-panel). The SDK only accepts a token
 * for the app id it was started with, so the second is tried when the first finds nobody.
 */
async function startSdk(appId: string): Promise<boolean> {
  if (!sdk) sdk = await import('buckyos/browser')
  for (const id of [appId || 'official-site', 'control-panel']) {
    await sdk.initBuckyOS(id)
    const who = await sdk.getCurrentIdentity()
    if (who.kind !== 'anonymous') return true
  }
  await sdk.initBuckyOS(appId || 'official-site')
  return false
}

async function boot() {
  gate(t(A.checking), [])
  let cfg: J
  try {
    const res = await fetch(`${API}/config`, { cache: 'no-store' })
    if (!res.ok) throw new Error(String(res.status))
    cfg = await res.json()
  } catch {
    gate(t(A.e_offline), ['retry'])
    return
  }
  dev = cfg.dev === true
  if (!dev) {
    try {
      // The SDK looks the Zone up over the network; a Zone that never answers must not leave the page checking.
      const signedIn = await Promise.race([
        startSdk(String(cfg.app_id ?? '')),
        new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error(t(A.zoneDown))), TIMEOUT_MS)),
      ])
      if (!signedIn) {
        gate(t(A.signInBody), ['signin'])
        return
      }
    } catch (e) {
      gate(`${t(A.sdkFailed)} ${e instanceof Error ? e.message : String(e)}`, ['retry'])
      return
    }
  }
  let me: J
  try {
    me = await call('GET', '/session')
  } catch (e) {
    if (e instanceof AuthLost) return
    if (e instanceof ApiError && e.code === 'zone_unreachable') gate(t(A.zoneDown), ['retry'])
    else gate(errText(e), ['retry'])
    return
  }
  ui.user.textContent = dev ? t(A.devMode) : `${t(A.signedInAs)} ${me.show_name || me.user_id}`
  ui.signout.hidden = dev
  ui.who.hidden = false
  ui.gate.hidden = true
  ui.app.hidden = false
  await route()
}

async function signIn() {
  if (!sdk) return boot()
  ui.signin.disabled = true
  try {
    await sdk.login()
  } catch (e) {
    ui.signin.disabled = false
    gate(`${t(A.sdkFailed)} ${e instanceof Error ? e.message : String(e)}`, ['signin', 'retry'])
  }
}

function signOut(thenSignIn: boolean) {
  if (!sdk) return
  sdk.logout()
  ui.user.textContent = ''
  ui.who.hidden = true
  gate(t(A.signInBody), ['signin'])
  // The logout request goes out with keepalive; give it a moment before the Zone's login page looks at the cookie.
  if (thenSignIn) window.setTimeout(() => void signIn(), 600)
}

// ---------- Routing ----------

function setNav(id: string) {
  for (const a of document.querySelectorAll<HTMLAnchorElement>('[data-nav]')) {
    if (a.dataset.nav === id) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
  }
}

async function route() {
  if (ui.app.hidden) return
  const [sec = 'overview', id] = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
  const my = ++seq
  ui.langLink.hash = location.hash
  setNav(sec)
  main.replaceChildren(h('p', { class: 'adm-toast' }, t(A.loading)))
  try {
    const nodes = await view(sec, id)
    if (my !== seq) return
    main.replaceChildren()
    append(main, nodes)
  } catch (e) {
    if (my !== seq || e instanceof AuthLost) return
    main.replaceChildren(note(errText(e), 'error'), h('div', null, btn(t(A.retry), 'btn--secondary', () => void route())))
  }
  // The overview reads the counts itself.
  if (sec !== 'overview') void refreshCounts()
}

async function view(sec: string, id?: string): Promise<Kid[]> {
  const s = sections.find((x) => x.id === sec)
  if (sec === 'request' && id) return messageDetail(id)
  if (s && 'type' in s) return id ? messageDetail(id) : messageList(s.type, s.label)
  if (sec === 'orders') return id ? orderDetail(id) : orderList()
  if (sec === 'codes') return codeList()
  if (sec === 'outbox') return outbox()
  if (sec === 'settings') return settingsForm()
  if (sec === 'audit') return auditList()
  return overview()
}

async function refreshCounts(data?: J) {
  try {
    const o: J = data ?? (await call<J>('GET', '/overview'))
    const open: Record<string, number> = {}
    for (const r of o.requests as { type: string; status: string; n: number }[]) {
      if (r.status === 'received') open[r.type] = (open[r.type] ?? 0) + r.n
    }
    const unfilled = (o.orders_30d as { status: string; n: number }[]).find((x) => x.status === 'unfilled')?.n ?? 0
    const counts: Record<string, number> = { ...open, outbox: o.outbox_pending, orders: unfilled }
    for (const el of document.querySelectorAll<HTMLElement>('[data-count]')) {
      const n = counts[el.dataset.count ?? ''] ?? 0
      el.textContent = String(n)
      el.hidden = n === 0
    }
  } catch {
    // Counts are a hint; the page itself reports errors.
  }
}

const header = (title: string, ...extra: Kid[]) => h('div', { class: 'adm-head' }, h('h1', { tabindex: '-1' }, title), extra)

function segmented(options: [string, string][], value: string, onPick: (v: string) => void) {
  return h(
    'div',
    { class: 'adm-seg', role: 'group' },
    options.map(([v, label]) =>
      h('button', { type: 'button', 'aria-pressed': String(v === value), on: { click: () => onPick(v) } }, label),
    ),
  )
}

function searchBox(value: string, onSearch: (q: string) => void) {
  const input = h('input', { class: 'input', type: 'search', placeholder: t(A.searchHint), 'aria-label': t(A.search), value })
  return h(
    'form',
    { class: 'adm-row', role: 'search', on: { submit: (e: Event) => { e.preventDefault(); onSearch(input.value.trim()) } } },
    input,
    h('button', { type: 'submit', class: 'btn btn--secondary btn--sm' }, t(A.search)),
  )
}

/** A list that loads `PAGE` rows at a time. */
async function pagedList(
  heads: Text[],
  fetchPage: (offset: number) => Promise<{ total?: number; items: J[] }>,
  row: (item: J) => HTMLTableRowElement,
  totalEl?: HTMLElement,
) {
  const tbody = h('tbody')
  const tbl = h('table', { class: 'adm-table' }, h('thead', null, h('tr', null, heads.map((x) => h('th', null, t(x))))), tbody)
  const more = btn(t(A.more), 'btn--secondary')
  const out = h('span', { class: 'adm-toast' })
  let offset = 0
  const load = async () => {
    const data = await fetchPage(offset)
    for (const item of data.items) tbody.append(row(item))
    offset += data.items.length
    if (totalEl && data.total !== undefined) totalEl.textContent = t(A.total, { n: data.total })
    more.hidden = data.total !== undefined ? offset >= data.total : data.items.length < PAGE
  }
  more.addEventListener('click', () => void act(more, out, load, ''))
  await load()
  if (offset === 0) return [empty()]
  return [tbl, h('div', { class: 'adm-row' }, more, out)]
}

// ---------- Overview ----------

async function overview(): Promise<Kid[]> {
  const o = await call('GET', '/overview')
  void refreshCounts(o)
  const reqs = o.requests as { type: string; status: string; n: number }[]
  const count = (type: string | null, status: string | null) =>
    reqs.filter((r) => (!type || r.type === type) && (!status || r.status === status)).reduce((a, r) => a + r.n, 0)
  const codes = Object.fromEntries((o.codes as { state: string; n: number }[]).map((c) => [c.state, c.n]))
  const orders = o.orders_30d as { status: string; n: number }[]
  const ordersTotal = orders.reduce((a, x) => a + x.n, 0)
  const paid = orders.filter((x) => x.status === 'paid').reduce((a, x) => a + x.n, 0)
  const sale = o.sale as J

  const warnings: Node[] = []
  if (!o.paypal.configured) warnings.push(note(t(A.warnPaypal), 'error'))
  else if (o.paypal.env === 'sandbox') warnings.push(note(t(A.warnLive)))
  if (!codes.available) warnings.push(note(t(A.warnCodes), 'error'))

  const stat = (hash: string, n: Kid, label: string) => h('a', { class: 'adm-stat', href: hash }, h('b', null, n), h('span', null, label))
  const firstOpen = sections.find((s) => 'type' in s && count(s.type, 'received') > 0)

  const saleState = String(sale.state)
  const saleCard = h(
    'div',
    { class: 'adm-card' },
    h('div', { class: 'adm-row' }, h('h2', null, t(A.ovSale)), pill(text(`sale_${saleState}`) ?? saleState, saleState === 'plenty' ? 'ok' : saleState === 'paused' ? '' : 'warn')),
    kv([
      [t(A.room), `${sale.room} / ${sale.monthly_limit}`],
      [t(A.colPrice), t(A.ovPrice, { p: `$${Number(sale.price_usd).toFixed(2)}`, c: sale.credits_usd })],
      [t(A.nextBatch), sale.next_batch ? t(A.ovNext, { d: sale.next_batch }) : ''],
    ]),
    h('div', { class: 'adm-row' }, h('a', { class: 'btn btn--secondary btn--sm', href: lang === 'zh' ? '/zh/plaza/#buy' : '/plaza/#buy', target: '_blank', rel: 'noopener' }, t(A.viewOnPlaza))),
  )

  const messageRows = sections
    .filter((s): s is Extract<(typeof sections)[number], { type: string }> => 'type' in s)
    .map((s) =>
      linkRow(`#/${s.id}`, [
        h('a', { href: `#/${s.id}` }, t(s.label)),
        count(s.type, 'received') || '',
        count(s.type, 'answered') || '',
        count(s.type, 'closed') || '',
      ]),
    )

  return [
    header(t(sections[0].label)),
    ...warnings,
    h(
      'div',
      { class: 'adm-grid' },
      stat(firstOpen ? `#/${firstOpen.id}` : '#/support', count(null, 'received'), t(A.ovOpen)),
      stat('#/codes', codes.available ?? 0, t(A.ovCodes)),
      stat('#/outbox', o.outbox_pending, t(A.ovOutbox)),
      stat('#/orders', t(A.ovPaid, { p: paid, n: ordersTotal }), t(A.ovOrders)),
    ),
    saleCard,
    h('h2', null, t(A.ovMessages)),
    table([A.ovMessages, A.st_open, A.st_answered, A.st_closed], messageRows),
  ]
}

// ---------- Messages ----------

async function messageList(type: string, label: Text): Promise<Kid[]> {
  const f = (filters[type] ??= { status: 'open', q: '' })
  const total = h('span', { class: 'adm-toast' })
  const list = await pagedList(
    [A.colId, A.colTime, A.colFrom, A.colMessage, A.colStatus],
    (offset) => call('GET', `/requests?${qs({ type, status: f.status, q: f.q, limit: PAGE, offset })}`),
    (r) =>
      linkRow(`#/${type}/${encodeURIComponent(r.id)}`, [
        h('a', { href: `#/${type}/${encodeURIComponent(r.id)}`, class: 'adm-mono' }, r.id),
        h('span', { class: 'nowrap' }, when(r.created_at)),
        r.email || h('span', { class: 'adm-toast' }, t(A.noEmail)),
        h('span', { class: 'excerpt' }, r.message || t(A.emptyMessage)),
        h(
          'span',
          { class: 'adm-row' },
          pill(text(`st_${r.status}`) ?? r.status, statusTone(r.status)),
          r.reply_count ? h('small', { class: 'adm-toast' }, `${t(A.replies)} ${r.reply_count}`) : null,
          r.invite_code ? pill(t(A.granted), 'ok') : null,
        ),
      ]),
    total,
  )
  return [
    header(t(label), total),
    h(
      'div',
      { class: 'adm-filters' },
      segmented(
        [['open', t(A.st_open)], ['answered', t(A.st_answered)], ['closed', t(A.st_closed)], ['', t(A.all)]],
        f.status,
        (v) => { f.status = v; void route() },
      ),
      searchBox(f.q, (q) => { f.q = q; void route() }),
    ),
    ...list,
  ]
}

function mailList(items: J[]): Kid[] {
  if (!items?.length) return []
  return [
    h('h2', null, t(A.mails)),
    h(
      'div',
      { class: 'adm-card' },
      items.map((m) =>
        h(
          'div',
          { class: 'adm-row' },
          pill(text(`ob_${m.status}`) ?? m.status, m.status === 'pending' ? 'warn' : m.status === 'sent' ? 'ok' : ''),
          h('span', null, m.subject),
          h('span', { class: 'adm-toast' }, `${m.to} · ${when(m.sent_at || m.created_at)}`),
          m.status === 'pending' ? h('a', { href: '#/outbox' }, t(A.ovOutbox)) : null,
        ),
      ),
    ),
  ]
}

async function messageDetail(id: string): Promise<Kid[]> {
  const r = await call('GET', `/requests/${encodeURIComponent(id)}`)
  const sec = sections.find((s) => 'type' in s && s.type === r.type) ?? sections[1]
  setNav(sec.id)
  const fields = Object.entries((r.fields ?? {}) as Record<string, unknown>).filter(([, v]) => v !== '' && v != null)

  const statusOut = h('span', { class: 'adm-toast' })
  const setStatus = (status: string) => act(statusBtn, statusOut, async () => {
    await call('POST', `/requests/${encodeURIComponent(id)}/status`, { status })
    await route()
  })
  const statusBtn =
    r.status === 'closed'
      ? btn(t(A.reopen), 'btn--secondary', () => void setStatus(r.replies?.length ? 'answered' : 'received'))
      : btn(t(A.markClosed), 'btn--secondary', () => void setStatus('closed'))

  // Reply
  const replyText = h('textarea', { class: 'textarea', rows: '5', placeholder: t(A.replyPlaceholder), 'aria-label': t(A.replies) })
  const notify = h('input', { type: 'checkbox', checked: Boolean(r.email), disabled: !r.email })
  const replyOut = h('span', { class: 'adm-toast' })
  const sendBtn = btn(t(A.sendReply), 'btn--primary', () =>
    void act(sendBtn, replyOut, async () => {
      await call('POST', `/requests/${encodeURIComponent(id)}/reply`, { body: replyText.value, notify: notify.checked })
      await route()
    }),
  )

  // Internal note
  const noteText = h('textarea', { class: 'textarea', rows: '3', 'aria-label': t(A.note), value: r.note ?? '' })
  const noteOut = h('span', { class: 'adm-toast' })
  const noteBtn = btn(t(A.saveNote), 'btn--secondary', () =>
    void act(noteBtn, noteOut, () => call('POST', `/requests/${encodeURIComponent(id)}/note`, { note: noteText.value }), t(A.saved)),
  )

  // Invite code for a waitlist request
  let grant: Node | null = null
  if (r.type === 'waitlist') {
    const grantOut = h('span', { class: 'adm-toast' })
    const grantBtn = btn(t(A.grant), 'btn--primary', () =>
      void act(grantBtn, grantOut, async () => {
        await call('POST', `/requests/${encodeURIComponent(id)}/grant-invite`)
        await route()
      }),
      { disabled: !r.email },
    )
    grant = h(
      'div',
      { class: 'adm-card' },
      r.invite_code
        ? h('div', { class: 'adm-row' }, pill(t(A.granted), 'ok'), h('span', { class: 'adm-mono' }, r.invite_code))
        : [h('p', { class: 'adm-toast' }, r.email ? t(A.grantHint) : t(A.e_no_email)), h('div', { class: 'adm-row' }, grantBtn, grantOut)],
    )
  }

  return [
    h('a', { href: `#/${sec.id}`, class: 'adm-toast' }, `← ${t(A.back)}`),
    header(`${t(sec.label)} · ${r.id}`, pill(text(`st_${r.status}`) ?? r.status, statusTone(r.status)), statusBtn),
    statusOut,
    h(
      'div',
      { class: 'adm-card' },
      kv([
        [t(A.colTime), when(r.created_at)],
        [t(A.colFrom), r.email ? h('a', { href: `mailto:${r.email}` }, r.email) : t(A.noEmail)],
        [t(A.language), r.locale === 'zh' ? '中文' : 'English'],
        [t(A.page), r.page],
        [t(A.recordLink), h('a', { href: recordUrl(r.locale, r.id, r.key), target: '_blank', rel: 'noopener' }, recordUrl(r.locale, r.id, '').replace(/&key=$/, ''))],
      ]),
      h('div', { class: 'adm-msg' }, r.message || t(A.emptyMessage)),
      fields.length
        ? [h('h2', null, t(A.details)), kv(fields.map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]))]
        : null,
    ),
    grant,
    h('h2', null, t(A.replies)),
    r.replies?.length
      ? h(
          'div',
          { class: 'adm-form' },
          (r.replies as J[]).map((x) =>
            h('div', { class: 'adm-reply' }, h('small', null, `${x.author} · ${when(x.created_at)} · ${t(A.by)} ${x.admin_user}`), h('div', { class: 'adm-msg' }, x.body)),
          ),
        )
      : h('p', { class: 'adm-toast' }, t(A.noReplies)),
    h(
      'div',
      { class: 'adm-card' },
      replyText,
      h('div', { class: 'adm-row' }, h('label', { class: 'adm-check' }, notify, r.email ? t(A.notify) : t(A.noEmail)), sendBtn, replyOut),
    ),
    h('div', { class: 'adm-card' }, h('label', { class: 'label' }, t(A.note)), noteText, h('div', { class: 'adm-row' }, noteBtn, noteOut)),
    ...mailList(r.outbox),
  ]
}

// ---------- Orders ----------

const ORDER_STATES = ['paid', 'pending', 'unfilled', 'refunded', 'cancelled', 'expired', 'failed', 'created']

async function orderList(): Promise<Kid[]> {
  const f = (filters.orders ??= { status: '', q: '' })
  const total = h('span', { class: 'adm-toast' })
  const select = h(
    'select',
    { class: 'select', 'aria-label': t(A.colStatus), value: f.status, on: { change: () => { f.status = select.value; void route() } } },
    h('option', { value: '' }, t(A.all)),
    ORDER_STATES.map((s) => h('option', { value: s }, text(`os_${s}`) ?? s)),
  )
  const list = await pagedList(
    [A.colOrder, A.colTime, A.colEmail, A.colAmount, A.colStatus, A.colCode],
    (offset) => call('GET', `/orders?${qs({ status: f.status, q: f.q, limit: PAGE, offset })}`),
    (o) =>
      linkRow(`#/orders/${encodeURIComponent(o.id)}`, [
        h('a', { href: `#/orders/${encodeURIComponent(o.id)}`, class: 'adm-mono' }, o.id),
        h('span', { class: 'nowrap' }, when(o.created_at)),
        o.email,
        h('span', { class: 'nowrap' }, `${o.amount} ${o.currency}`),
        pill(text(`os_${o.status}`) ?? o.status, orderTone(o.status)),
        o.code ? h('span', { class: 'adm-mono' }, o.code) : '',
      ]),
    total,
  )
  return [
    header(t(sections.find((s) => s.id === 'orders')!.label), total),
    h('div', { class: 'adm-filters' }, select, searchBox(f.q, (q) => { f.q = q; void route() })),
    ...list,
  ]
}

async function orderDetail(id: string): Promise<Kid[]> {
  const o = await call('GET', `/orders/${encodeURIComponent(id)}`)
  const syncOut = h('span', { class: 'adm-toast' })
  const syncBtn = btn(t(A.syncOrder), 'btn--secondary', () =>
    void act(syncBtn, syncOut, async () => {
      await call('POST', `/orders/${encodeURIComponent(id)}/sync`)
      await route()
    }),
  )
  let refund: Node | null = null
  if (o.status === 'paid' || o.status === 'unfilled') {
    const refundNote = h('input', { class: 'input', 'aria-label': t(A.refundNote), placeholder: t(A.refundNote) })
    const refundOut = h('span', { class: 'adm-toast' })
    const refundBtn = btn(t(A.markRefunded), 'btn--secondary', () =>
      void act(refundBtn, refundOut, async () => {
        await call('POST', `/orders/${encodeURIComponent(id)}/refunded`, { note: refundNote.value })
        await route()
      }),
    )
    refund = h('div', { class: 'adm-card' }, h('p', { class: 'adm-toast' }, t(A.refundHint)), refundNote, h('div', { class: 'adm-row' }, refundBtn, refundOut))
  }
  const paypalLink = (pid: string) =>
    pid ? h('span', { class: 'adm-mono' }, pid) : ''
  return [
    h('a', { href: '#/orders', class: 'adm-toast' }, `← ${t(A.back)}`),
    header(`${t(A.colOrder)} ${o.id}`, pill(text(`os_${o.status}`) ?? o.status, orderTone(o.status)), o.status !== 'refunded' ? syncBtn : null),
    syncOut,
    o.status === 'unfilled' ? note(t(A.os_unfilled), 'error') : null,
    h(
      'div',
      { class: 'adm-card' },
      kv([
        [t(A.colEmail), o.email ? h('a', { href: `mailto:${o.email}` }, o.email) : ''],
        [t(A.colAmount), `${o.amount} ${o.currency}`],
        [t(A.colCode), o.code ? h('a', { href: `#/codes`, class: 'adm-mono' }, o.code) : ''],
        [t(A.language), o.locale === 'zh' ? '中文' : 'English'],
        [t(A.colTime), when(o.created_at)],
        [t(A.holdUntil), o.status === 'pending' || o.status === 'created' ? when(o.hold_until) : ''],
        [t(A.paidAt), when(o.paid_at)],
        [t(A.paypalOrder), paypalLink(o.provider_order_id)],
        [t(A.paypalCapture), paypalLink(o.provider_capture_id)],
        ['PayPal status', o.provider_status],
        [t(A.problem), o.error],
        [t(A.refundNote), o.note],
      ]),
    ),
    refund,
    ...mailList(o.outbox),
  ]
}

// ---------- Codes ----------

const CODE_STATES = ['available', 'reserved', 'sold', 'granted', 'void']

async function codeList(): Promise<Kid[]> {
  const f = (filters.codes ??= { status: 'available', q: '' })
  const total = h('span', { class: 'adm-toast' })

  const codesIn = h('textarea', { class: 'textarea', rows: '5', 'aria-label': t(A.importTitle), spellcheck: 'false' })
  const batchIn = h('input', { class: 'input', 'aria-label': t(A.batch), placeholder: t(A.batch), value: new Date().toISOString().slice(0, 7) })
  const importOut = h('span', { class: 'adm-toast' })
  const importBtn = btn(t(A.importBtn), 'btn--primary', () =>
    void act(importBtn, importOut, async () => {
      const r = await call('POST', '/codes', { codes: codesIn.value, batch: batchIn.value })
      const bad = r.invalid as string[]
      const msg = t(A.importResult, { a: r.added, d: r.duplicates, i: r.invalid_count }) + (bad.length ? `: ${bad.join(', ')}` : '')
      await route()
      // The list was drawn again; say what happened in its new import card.
      const out = main.querySelector<HTMLElement>('[data-import-out]')
      if (out) out.textContent = msg
    }),
  )
  importOut.setAttribute('data-import-out', '')

  const select = h(
    'select',
    { class: 'select', 'aria-label': t(A.colStatus), value: f.status, on: { change: () => { f.status = select.value; void route() } } },
    h('option', { value: '' }, t(A.all)),
    CODE_STATES.map((s) => h('option', { value: s }, text(`cs_${s}`) ?? s)),
  )

  const list = await pagedList(
    [A.colCode, A.colStatus, A.colBatch, A.colUsedBy, A.colAdded, A.colAction],
    (offset) => call('GET', `/codes?${qs({ state: f.status, q: f.q, limit: PAGE, offset })}`),
    (c) => {
      const out = h('span', { class: 'adm-toast' })
      const voidBtn: HTMLButtonElement | null =
        c.state === 'available'
          ? btn(t(A.voidBtn), 'btn--ghost', () =>
              void act(voidBtn!, out, async () => {
                await call('POST', `/codes/${encodeURIComponent(c.code)}/void`)
                voidBtn!.remove()
                stateCell.replaceChildren(pill(t(A.cs_void)))
              }),
            )
          : null
      const stateCell = h('span', null, pill(text(`cs_${c.state}`) ?? c.state, c.state === 'available' ? 'ok' : c.state === 'reserved' ? 'warn' : ''))
      return h(
        'tr',
        null,
        h('td', { class: 'adm-mono' }, c.code),
        h('td', null, stateCell),
        h('td', null, c.batch),
        h(
          'td',
          null,
          c.order_id ? h('a', { href: `#/orders/${encodeURIComponent(c.order_id)}`, class: 'adm-mono' }, c.order_id) : null,
          c.request_id ? h('a', { href: `#/request/${encodeURIComponent(c.request_id)}`, class: 'adm-mono' }, c.request_id) : null,
        ),
        h('td', { class: 'nowrap' }, when(c.added_at)),
        h('td', null, voidBtn, out),
      )
    },
    total,
  )

  return [
    header(t(sections.find((s) => s.id === 'codes')!.label), total),
    h(
      'div',
      { class: 'adm-card' },
      h('h2', null, t(A.importTitle)),
      h('p', { class: 'adm-toast' }, t(A.importHint)),
      codesIn,
      h('div', { class: 'adm-row' }, batchIn, importBtn, importOut),
    ),
    h('div', { class: 'adm-filters' }, select, searchBox(f.q, (q) => { f.q = q; void route() })),
    ...list,
  ]
}

// ---------- Outbox ----------

async function outbox(): Promise<Kid[]> {
  const f = (filters.outbox ??= { status: 'pending', q: '' })
  const data = await call('GET', `/outbox?${qs({ status: f.status, limit: 200 })}`)
  const ready = data.mail_ready === true

  const card = (m: J) => {
    const out = h('span', { class: 'adm-toast' })
    const set = (action: string, b: HTMLButtonElement) =>
      act(b, out, async () => {
        await call('POST', `/outbox/${m.id}/${action}`)
        await route()
      })
    const mailto = `mailto:${encodeURIComponent(m.to).replace(/%40/g, '@')}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body)}`
    const copyBtn: HTMLButtonElement = btn(t(A.copy), 'btn--ghost', () =>
      void act(copyBtn, out, () => navigator.clipboard.writeText(`${t(A.to)}: ${m.to}\n${m.subject}\n\n${m.body}`), t(A.copied)),
    )
    const sendBtn: HTMLButtonElement = btn(t(A.sendNow), 'btn--primary', () => void set('send', sendBtn))
    const sentBtn: HTMLButtonElement = btn(t(A.markSent), 'btn--secondary', () => void set('sent', sentBtn))
    const dismissBtn: HTMLButtonElement = btn(t(A.dismiss), 'btn--ghost', () => void set('dismiss', dismissBtn))
    const restoreBtn: HTMLButtonElement = btn(t(A.restore), 'btn--secondary', () => void set('restore', restoreBtn))
    const refHash = m.ref?.startsWith('O-') ? `#/orders/${encodeURIComponent(m.ref)}` : `#/request/${encodeURIComponent(m.ref ?? '')}`
    return h(
      'div',
      { class: 'adm-card' },
      h(
        'div',
        { class: 'adm-row' },
        pill(text(`ob_${m.status}`) ?? m.status, m.status === 'pending' ? 'warn' : m.status === 'sent' ? 'ok' : ''),
        pill(text(`kind_${m.kind}`) ?? m.kind),
        h('h2', null, m.subject),
      ),
      kv([
        [t(A.to), m.to],
        [t(A.colQueued), when(m.created_at)],
        [t(A.ob_sent), m.sent_at ? `${when(m.sent_at)} · ${m.sent_by ?? ''}` : ''],
        [t(A.colTarget), m.ref ? h('a', { href: refHash, class: 'adm-mono' }, m.ref) : ''],
        [t(A.lastError), m.last_error],
      ]),
      h('details', null, h('summary', null, t(A.colDetail)), h('pre', { class: 'adm-pre' }, m.body)),
      h(
        'div',
        { class: 'adm-row' },
        m.status === 'pending' && ready ? sendBtn : null,
        m.status === 'pending' ? h('a', { class: 'btn btn--sm btn--secondary', href: mailto }, t(A.openMail)) : null,
        copyBtn,
        m.status === 'pending' ? sentBtn : null,
        m.status === 'pending' ? dismissBtn : null,
        m.status === 'dismissed' ? restoreBtn : null,
        out,
      ),
    )
  }

  const items = data.items as J[]
  return [
    header(t(sections.find((s) => s.id === 'outbox')!.label)),
    ready ? null : note(t(A.mailOff)),
    h(
      'div',
      { class: 'adm-filters' },
      segmented(
        [['pending', t(A.ob_pending)], ['sent', t(A.ob_sent)], ['dismissed', t(A.ob_dismissed)], ['', t(A.all)]],
        f.status,
        (v) => { f.status = v; void route() },
      ),
    ),
    ...(items.length ? items.map(card) : [empty()]),
  ]
}

// ---------- Settings ----------

async function settingsForm(): Promise<Kid[]> {
  const s = await call('GET', '/settings')
  const field = (label: string, input: HTMLElement, hint?: string) =>
    h('label', { class: 'field' }, h('span', { class: 'label' }, label), input, hint ? h('span', { class: 'hint' }, hint) : null)
  const inp = (value: unknown, attrs: Record<string, unknown> = {}) => h('input', { class: 'input', value: String(value ?? ''), ...attrs })
  const num = (value: unknown, min: number, max: number) => inp(value, { type: 'number', min, max, step: 1 })
  const check = (value: boolean, label: string) => {
    const box = h('input', { type: 'checkbox', checked: value })
    return [box, h('label', { class: 'adm-check' }, box, label)] as const
  }
  const secretIn = (state: string) =>
    inp('', { type: 'password', autocomplete: 'new-password', placeholder: state ? t(A.secretSet) : t(A.secretUnset) })
  const select = (value: string, options: [string, string][]) =>
    h('select', { class: 'select', value }, options.map(([v, l]) => h('option', { value: v }, l)))

  const [saleOn, saleOnRow] = check(s.sale.enabled, t(A.saleEnabled))
  const price = num(s.sale.price_cents, 50, 100000)
  const currency = inp(s.sale.currency, { maxlength: 3, pattern: '[A-Z]{3}' })
  const credits = num(s.sale.credits_usd, 0, 10000)
  const monthly = num(s.sale.monthly_limit, 0, 100000)
  const low = num(s.sale.low_threshold, 0, 100000)
  const nextBatch = inp(s.sale.next_batch, { type: 'date' })
  const hold = num(s.sale.hold_minutes, 5, 1440)

  const ppEnv = select(s.paypal.env, [['sandbox', t(A.sandbox)], ['live', t(A.live)]])
  const ppId = inp(s.paypal.client_id, { autocomplete: 'off', spellcheck: 'false' })
  const ppSecret = secretIn(s.paypal.client_secret)

  const mProvider = select(s.mail.provider, [['none', t(A.providerNone)], ['graph', t(A.providerGraph)]])
  const mFrom = inp(s.mail.from, { type: 'email' })
  const mToken = inp(s.mail.token_url, { type: 'url', placeholder: 'https://login.microsoftonline.com/<tenant>/oauth2/v2.0/token' })
  const mId = inp(s.mail.client_id, { autocomplete: 'off', spellcheck: 'false' })
  const mSecret = secretIn(s.mail.client_secret)
  const mScope = inp(s.mail.scope)
  const mEndpoint = inp(s.mail.endpoint, { type: 'url' })
  const [mAuto, mAutoRow] = check(s.mail.auto_send, t(A.autoSend))

  const sitePublic = inp(s.site.public_url, { type: 'url' })
  const authorEn = inp(s.site.reply_author_en, { maxlength: 80 })
  const authorZh = inp(s.site.reply_author_zh, { maxlength: 80 })

  const saveOut = h('span', { class: 'adm-toast' })
  const saveBtn = h('button', { type: 'submit', class: 'btn btn--primary' }, t(A.save))
  const form = h(
    'form',
    {
      class: 'adm-form',
      on: {
        submit: (e: Event) => {
          e.preventDefault()
          void act(saveBtn, saveOut, async () => {
            await call('PUT', '/settings', {
              sale: {
                enabled: saleOn.checked,
                price_cents: Number(price.value),
                currency: currency.value.trim().toUpperCase(),
                credits_usd: Number(credits.value),
                monthly_limit: Number(monthly.value),
                low_threshold: Number(low.value),
                next_batch: nextBatch.value,
                hold_minutes: Number(hold.value),
              },
              paypal: { env: ppEnv.value, client_id: ppId.value, client_secret: ppSecret.value },
              mail: {
                provider: mProvider.value,
                from: mFrom.value,
                token_url: mToken.value,
                client_id: mId.value,
                client_secret: mSecret.value,
                scope: mScope.value,
                endpoint: mEndpoint.value,
                auto_send: mAuto.checked,
              },
              site: { public_url: sitePublic.value, reply_author_en: authorEn.value, reply_author_zh: authorZh.value },
            })
            await route()
            const out = main.querySelector<HTMLElement>('[data-save-out]')
            if (out) out.textContent = t(A.saved)
          })
        },
      },
    },
  )
  saveOut.setAttribute('data-save-out', '')

  const testOut = h('span', { class: 'adm-toast' })
  const testPaypal: HTMLButtonElement = btn(t(A.testPaypal), 'btn--secondary', () =>
    void act(testPaypal, testOut, () => call('POST', '/settings/paypal-test'), t(A.paypalOk)),
  )
  const mailTo = inp('', { type: 'email', 'aria-label': t(A.testMail), placeholder: 'name@example.com' })
  const mailOut = h('span', { class: 'adm-toast' })
  const testMail: HTMLButtonElement = btn(t(A.testMail), 'btn--secondary', () =>
    void act(testMail, mailOut, () => call('POST', '/settings/mail-test', { to: mailTo.value }), t(A.mailOk)),
  )

  append(form, [
    h(
      'div',
      { class: 'adm-card' },
      h('h2', null, t(A.setSale)),
      saleOnRow,
      h(
        'div',
        { class: 'field-row' },
        field(t(A.price), price),
        field(t(A.currency), currency),
        field(t(A.credits), credits),
        field(t(A.monthlyLimit), monthly),
        field(t(A.lowThreshold), low),
        field(t(A.holdMinutes), hold),
        field(t(A.nextBatch), nextBatch),
      ),
    ),
    h(
      'div',
      { class: 'adm-card' },
      h('h2', null, t(A.setPaypal)),
      h('p', { class: 'adm-toast' }, t(A.paypalHint), ' ', t(A.secretsHint)),
      h(
        'div',
        { class: 'field-row' },
        field(t(A.env), ppEnv),
        field(t(A.clientId), ppId),
        field(t(A.clientSecret), ppSecret),
      ),
      h('div', { class: 'adm-row' }, testPaypal, testOut),
    ),
    h(
      'div',
      { class: 'adm-card' },
      h('h2', null, t(A.setMail)),
      h('p', { class: 'adm-toast' }, t(A.mailHint), ' ', t(A.secretsHint)),
      h(
        'div',
        { class: 'field-row' },
        field(t(A.provider), mProvider),
        field(t(A.from), mFrom),
        field(t(A.tokenUrl), mToken),
        field(t(A.clientId), mId),
        field(t(A.clientSecret), mSecret),
        field(t(A.scope), mScope),
        field(t(A.endpoint), mEndpoint),
      ),
      mAutoRow,
      h('div', { class: 'adm-row' }, mailTo, testMail, mailOut),
    ),
    h(
      'div',
      { class: 'adm-card' },
      h('h2', null, t(A.setSite)),
      h(
        'div',
        { class: 'field-row' },
        field(t(A.publicUrl), sitePublic),
        field(t(A.authorEn), authorEn),
        field(t(A.authorZh), authorZh),
      ),
    ),
    h('div', { class: 'adm-row' }, saveBtn, saveOut, h('span', { class: 'adm-toast' }, t(A.testsUseSaved))),
  ])

  return [header(t(sections.find((x) => x.id === 'settings')!.label)), form]
}

// ---------- Activity ----------

async function auditList(): Promise<Kid[]> {
  const list = await pagedList(
    [A.colWhen, A.colWho, A.colAction, A.colTarget, A.colDetail],
    (offset) => call('GET', `/audit?${qs({ limit: PAGE, offset })}`),
    (a) =>
      h(
        'tr',
        null,
        h('td', { class: 'nowrap' }, when(a.at)),
        h('td', null, a.actor),
        h('td', { class: 'adm-mono' }, a.action),
        h('td', { class: 'adm-mono' }, a.target),
        h('td', null, a.detail),
      ),
  )
  return [header(t(sections.find((x) => x.id === 'audit')!.label)), ...list]
}

// ---------- Start ----------

export function start() {
  const root = document.querySelector<HTMLElement>('[data-admin]')
  if (!root) return
  lang = root.dataset.lang === 'zh' ? 'zh' : 'en'
  const q = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!
  main = q('[data-main]')
  ui = {
    gate: q('[data-gate]'),
    gateText: q('[data-gate-text]'),
    gateActions: q('[data-gate-actions]'),
    signin: q('[data-signin]'),
    retry: q('[data-retry]'),
    switchAcc: q('[data-switch]'),
    app: q('[data-app]'),
    who: q('[data-who]'),
    user: q('[data-user]'),
    signout: q('[data-signout]'),
    langLink: q('[data-lang-link]'),
  }
  ui.signin.addEventListener('click', () => void signIn())
  ui.retry.addEventListener('click', () => void boot())
  ui.switchAcc.addEventListener('click', () => signOut(true))
  ui.signout.addEventListener('click', () => signOut(false))
  window.addEventListener('hashchange', () => void route())
  void boot()
}
