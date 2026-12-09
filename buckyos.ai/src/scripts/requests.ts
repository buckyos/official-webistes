// Client side of the site API (doc/site-api.md): every form that sends something to the team, the record page, and
// the list of requests made from this browser.

import { site } from '../data/site'

export type RequestType = 'support' | 'uninstall' | 'enterprise' | 'waitlist' | 'work'

export interface SentRecord {
  id: string
  key: string
  type: RequestType
  created_at: string
}

export interface RecordView {
  id: string
  type: RequestType
  created_at: string
  status: 'received' | 'answered' | 'closed'
  message: string
  replies: { author: string; created_at: string; body: string }[]
}

const STORE = 'buckyos.requests'
const TIMEOUT_MS = 15000

export const api = (path: string) => `${site.apiBase.replace(/\/$/, '')}${path}`

export const remember = (r: SentRecord) => {
  try {
    const list = recall().filter((x) => x.id !== r.id)
    list.unshift(r)
    localStorage.setItem(STORE, JSON.stringify(list.slice(0, 20)))
  } catch {
    // Private mode or storage full: the record link on screen still works.
  }
}

export const recall = (): SentRecord[] => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE) || '[]')
    return Array.isArray(raw) ? raw.filter((r) => r && typeof r.id === 'string' && typeof r.key === 'string') : []
  } catch {
    return []
  }
}

export const recordUrl = (lang: string, id: string, key: string) =>
  `${lang === 'zh' ? '/zh' : ''}/support/record/?id=${encodeURIComponent(id)}&key=${encodeURIComponent(key)}`

export type SendResult =
  | { ok: true; id: string; key: string }
  /** The server answered and refused: nothing was saved. */
  | { ok: false; reached: true; error: string }
  /** No answer (offline, timeout): it may or may not have arrived; a retry with the same id is safe. */
  | { ok: false; reached: false }

export async function send(payload: Record<string, unknown>): Promise<SendResult> {
  const ctrl = new AbortController()
  const timer = window.setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(api('/v1/requests'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    })
    const body = await res.json().catch(() => ({}))
    if (res.ok && body.id && body.key) return { ok: true, id: body.id, key: body.key }
    if (res.status >= 500 || res.status === 0) return { ok: false, reached: false }
    return { ok: false, reached: true, error: String(body.error || res.status) }
  } catch {
    return { ok: false, reached: false }
  } finally {
    window.clearTimeout(timer)
  }
}

export async function fetchRecord(id: string, key: string): Promise<RecordView | 'not-found' | 'error'> {
  try {
    const res = await fetch(api(`/v1/requests/${encodeURIComponent(id)}?key=${encodeURIComponent(key)}`), {
      headers: { accept: 'application/json' },
    })
    if (res.status === 404) return 'not-found'
    if (!res.ok) return 'error'
    return (await res.json()) as RecordView
  } catch {
    return 'error'
  }
}

const newRequestId = () =>
  (crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`).replace(/-/g, '')

/**
 * Wires every form[data-request-form]. The form names its type in data-type and its main text field "message";
 * an "email" field is sent as the reply address; anything else goes into `fields`. One client_request_id per form
 * until it succeeds, so a double click or a retry never makes a second record.
 */
export function wireForms() {
  for (const form of document.querySelectorAll<HTMLFormElement>('form[data-request-form]')) {
    if (form.dataset.wired) continue
    form.dataset.wired = '1'
    const lang = document.documentElement.lang.startsWith('zh') ? 'zh' : 'en'
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]')!
    const note = form.querySelector<HTMLElement>('[data-form-note]')!
    const done = document.getElementById(form.dataset.done || '') as HTMLElement | null
    let rid = newRequestId()
    let busy = false

    // A form marked data-prefill takes its text from the address, so the uninstaller can hand over a note it could
    // not confirm was delivered: /support/?from=uninstall&rid=<its client_request_id>&message=…#contact. Reusing
    // its rid means that if the first try did arrive, sending again returns that record instead of a second one.
    if (form.hasAttribute('data-prefill')) {
      const q = new URLSearchParams(location.search)
      const from = q.get('from')
      const qrid = q.get('rid') ?? ''
      if (from === 'uninstall') form.dataset.type = 'uninstall'
      if (/^[A-Za-z0-9_-]{8,64}$/.test(qrid)) rid = qrid
      for (const name of ['message', 'topic', 'os']) {
        const v = q.get(name)
        const el = form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null
        if (!v || !el) continue
        if (el instanceof HTMLSelectElement && ![...el.options].some((o) => o.value === v)) continue
        el.value = v.slice(0, 4000)
      }
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault()
      if (busy) return
      if (!form.reportValidity()) return
      const type = form.dataset.type as RequestType
      busy = true
      const label = button.textContent
      button.disabled = true
      button.textContent = button.dataset.sending || label
      note.hidden = true

      const data = new FormData(form)
      const fields: Record<string, string> = {}
      for (const [k, v] of data.entries()) if (k !== 'message' && k !== 'email' && typeof v === 'string' && v) fields[k] = v
      const result = await send({
        type,
        email: String(data.get('email') ?? ''),
        message: String(data.get('message') ?? ''),
        fields,
        locale: lang,
        client_request_id: rid,
        page: location.pathname,
      })

      busy = false
      button.disabled = false
      button.textContent = label
      if (result.ok) {
        const record: SentRecord = { id: result.id, key: result.key, type, created_at: new Date().toISOString() }
        remember(record)
        rid = newRequestId()
        if (done) {
          form.hidden = true
          done.hidden = false
          done.querySelectorAll<HTMLAnchorElement>('[data-record-link]').forEach((a) => (a.href = recordUrl(lang, result.id, result.key)))
          done.querySelectorAll<HTMLElement>('[data-record-id]').forEach((el) => (el.textContent = result.id))
          done.querySelectorAll<HTMLElement>('[data-echo-email]').forEach((el) => (el.textContent = String(data.get('email') ?? '')))
          done.focus()
        }
        return
      }
      note.hidden = false
      note.querySelector('[data-text]')!.textContent = result.reached
        ? note.dataset.refused || ''
        : note.dataset.unknown || ''
    })
  }
}
