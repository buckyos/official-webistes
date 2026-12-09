// The guide reader (/guide/): shows one slide at a time, like a deck. Arrow keys, the buttons, a swipe or a link in
// the contents turn the page; the address keeps the slide's id so a link opens on it. Without this script every
// slide is shown one after another, as a long article.
//
// It also lays out each slide's picture: the drawn scene has a fixed size and is scaled to fit its panel, and the
// numbered callouts are placed on the scene elements they name.

const deck = document.querySelector<HTMLElement>('[data-deck]')
const narrow = window.matchMedia('(max-width: 720px)')

// ---------- Pictures ----------

type Rect = { x: number; y: number; w: number; h: number }

function layout(fig: HTMLElement) {
  const canvas = fig.querySelector<HTMLElement>('[data-gv-canvas]')
  if (!canvas || fig.offsetParent === null) return
  const cw = Number(fig.dataset.w)
  const ch = Number(fig.dataset.h)
  const crop = fig.dataset.crop?.split(',').map(Number)
  const region: Rect = narrow.matches && crop ? { x: crop[0], y: crop[1], w: crop[2], h: crop[3] } : { x: 0, y: 0, w: cw, h: ch }
  const W = fig.clientWidth
  const H = fig.clientHeight
  if (!W || !H) return
  const k = Math.min(W / region.w, H / region.h)
  const ox = (W - region.w * k) / 2 - region.x * k
  const oy = (H - region.h * k) / 2 - region.y * k
  canvas.style.transform = `translate(${ox}px, ${oy}px) scale(${k})`

  // Scene elements are measured in the canvas's own pixels, so undo the scale the browser reports.
  const base = canvas.getBoundingClientRect()
  const toCanvas = (el: Element): Rect => {
    const r = el.getBoundingClientRect()
    return { x: (r.left - base.left) / k, y: (r.top - base.top) / k, w: r.width / k, h: r.height / k }
  }

  // Where each callout points, in panel pixels.
  const pad = 6
  const pins = [...fig.querySelectorAll<HTMLElement>('[data-gv-pin]')]
  const boxes = pins.map((pin): Rect | undefined => {
    let box: Rect | undefined
    if (pin.dataset.t) {
      const target = canvas.querySelector(`[data-t="${pin.dataset.t}"]`)
      if (target) box = toCanvas(target)
      else console.warn(`guide: no element for callout "${pin.dataset.t}"`)
    } else if (pin.dataset.box) {
      const [x, y, w, h] = pin.dataset.box.split(',').map(Number)
      box = { x, y, w, h }
    }
    if (!box) return undefined
    return { x: box.x * k + ox - pad, y: box.y * k + oy - pad, w: box.w * k + pad * 2, h: box.h * k + pad * 2 }
  })

  // Each label tries the side the slide asks for, then the others. A spot is good when the label stays in the
  // panel and covers neither another label nor another callout's area. With no good spot only the number is
  // shown, on the area's corner; pointing at it or at its line in the list shows the label.
  const hit = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
  const taken: Rect[] = []
  const order = ['right', 'left', 'bottom', 'top']
  pins.forEach((pin, i) => {
    const hl = fig.querySelector<HTMLElement>(`[data-gv-hl="${pin.dataset.gvPin}"]`)
    // A callout on a part the crop leaves out is not drawn; its line in the list still explains it.
    const b0 = boxes[i]
    const b = b0 && b0.x + b0.w / 2 > 0 && b0.x + b0.w / 2 < W && b0.y + b0.h / 2 > 0 && b0.y + b0.h / 2 < H ? b0 : undefined
    pin.hidden = !b
    if (hl) hl.hidden = !b
    if (!b || !hl) return
    hl.style.cssText = `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px`
    const want = pin.dataset.want ?? pin.dataset.side ?? 'right'
    pin.dataset.want = want
    // Areas that sit inside one another (a list and one of its items) may carry each other's labels.
    const within = (a: Rect, c: Rect) => a.x + a.w / 2 > c.x && a.x + a.w / 2 < c.x + c.w && a.y + a.h / 2 > c.y && a.y + a.h / 2 < c.y + c.h
    const others = boxes.filter((o, j): o is Rect => !!o && j !== i && !within(o, b) && !within(b, o))
    const gap = 10
    const at = (side: string) => {
      pin.dataset.side = side
      if (side === 'right') pin.style.cssText = `left:${b.x + b.w + gap}px;top:${b.y + b.h / 2}px`
      if (side === 'left') pin.style.cssText = `left:${b.x - gap}px;top:${b.y + b.h / 2}px`
      if (side === 'top') pin.style.cssText = `left:${b.x + b.w / 2}px;top:${b.y - gap}px`
      if (side === 'bottom') pin.style.cssText = `left:${b.x + b.w / 2}px;top:${b.y + b.h + gap}px`
      if (side === 'corner')
        pin.style.cssText = `left:${Math.min(Math.max(b.x + 2, 14), W - 14)}px;top:${Math.min(Math.max(b.y + 2, 14), H - 14)}px`
      const r = pin.getBoundingClientRect()
      const f = fig.getBoundingClientRect()
      return { x: r.left - f.left, y: r.top - f.top, w: r.width, h: r.height }
    }
    for (const side of [want, ...order.filter((o) => o !== want)]) {
      const r = at(side)
      const inside = r.x >= 4 && r.y >= 4 && r.x + r.w <= W - 4 && r.y + r.h <= H - 4
      if (inside && !taken.some((t) => hit(t, r)) && !others.some((o) => hit(o, r))) {
        taken.push(r)
        return
      }
    }
    taken.push(at('corner'))
  })
  fig.classList.add('gv--ready')
}

const layoutAll = (root: ParentNode = document) => {
  for (const fig of root.querySelectorAll<HTMLElement>('[data-gv]')) layout(fig)
}

const resized = new ResizeObserver((entries) => {
  for (const e of entries) layout(e.target as HTMLElement)
})
for (const fig of document.querySelectorAll<HTMLElement>('[data-gv]')) resized.observe(fig)
narrow.addEventListener('change', () => layoutAll())
// Fonts change text widths, and with them where the callouts belong.
document.fonts?.ready.then(() => layoutAll())

// A callout and its line in the list light up together, from either side.
for (const el of document.querySelectorAll<HTMLElement>('[data-legend], [data-gv-pin]')) {
  const slide = el.closest('[data-slide]') ?? document
  const i = el.dataset.legend ?? el.dataset.gvPin
  const hot = (on: boolean) => {
    for (const sel of [`[data-gv-pin="${i}"]`, `[data-gv-hl="${i}"]`, `[data-legend="${i}"]`])
      slide.querySelector(sel)?.classList.toggle('is-hot', on)
  }
  el.addEventListener('pointerenter', () => hot(true))
  el.addEventListener('pointerleave', () => hot(false))
}

// ---------- Deck ----------

if (deck) {
  const slides = [...deck.querySelectorAll<HTMLElement>('[data-slide]')]
  const counter = deck.querySelector<HTMLElement>('[data-counter]')
  const bar = deck.querySelector<HTMLElement>('[data-progress]')
  const prev = deck.querySelector<HTMLButtonElement>('[data-prev]')
  const next = deck.querySelector<HTMLButtonElement>('[data-next]')
  const nextTitle = deck.querySelector<HTMLElement>('[data-next-title]')
  const toc = document.querySelector<HTMLElement>('[data-toc]')
  const tocOpen = deck.querySelector<HTMLButtonElement>('[data-toc-open]')
  const tocClose = document.querySelector<HTMLButtonElement>('[data-toc-close]')
  const scrim = document.querySelector<HTMLElement>('[data-toc-scrim]')
  let current = -1

  document.documentElement.classList.add('deck-on')

  const indexOf = (id: string) => slides.findIndex((s) => s.id === id)

  const show = (i: number, opts: { focus?: boolean; push?: boolean } = {}) => {
    i = Math.max(0, Math.min(slides.length - 1, i))
    if (i === current) return
    const dir = i > current ? 1 : -1
    current = i
    slides.forEach((s, j) => {
      s.hidden = j !== i
      s.dataset.dir = String(dir)
    })
    const s = slides[i]
    layoutAll(s)

    if (counter) counter.textContent = `${i + 1} / ${slides.length}`
    if (bar) bar.style.setProperty('--p', String((i + 1) / slides.length))
    if (prev) prev.disabled = i === 0
    if (next) next.disabled = i === slides.length - 1
    if (nextTitle) nextTitle.textContent = i < slides.length - 1 ? (slides[i + 1].dataset.title ?? '') : ''

    for (const a of document.querySelectorAll<HTMLAnchorElement>('[data-toc-link]'))
      a.toggleAttribute('aria-current', a.dataset.tocLink === s.id)
    for (const ch of document.querySelectorAll<HTMLElement>('[data-toc-ch]'))
      ch.toggleAttribute('data-open', ch.dataset.tocCh === s.dataset.chapter)
    // Keep the current entry in view inside the contents column, without scrolling the page.
    const list = document.querySelector<HTMLElement>('[data-toc-scroll]')
    const cur = list?.querySelector<HTMLElement>('[data-toc-link][aria-current]')
    if (list && cur && list.clientHeight) {
      const lr = list.getBoundingClientRect()
      const cr = cur.getBoundingClientRect()
      if (cr.top < lr.top + 48 || cr.bottom > lr.bottom - 24) list.scrollTop += cr.top - lr.top - lr.height / 3
    }

    const url = `${location.pathname}${location.search}#${s.id}`
    if (opts.push) history.pushState(null, '', url)
    else history.replaceState(null, '', url)

    // On a phone the slide can be taller than the screen: start the new one from its top.
    const top = deck.getBoundingClientRect().top
    if (top < 0) window.scrollBy({ top: top - 8 })
    if (opts.focus) s.querySelector<HTMLElement>('[data-slide-title]')?.focus({ preventScroll: true })
  }

  const go = (d: number) => show(current + d)
  prev?.addEventListener('click', () => go(-1))
  next?.addEventListener('click', () => go(1))

  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
    const el = e.target as HTMLElement
    if (el.closest('input, textarea, select, [contenteditable], dialog[open]')) return
    if (e.key === 'ArrowRight' || e.key === 'PageDown') go(1)
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(-1)
    else if (e.key === 'Home' && !el.closest('a, button')) show(0)
    else if (e.key === 'End' && !el.closest('a, button')) show(slides.length - 1)
    else if (e.key === 'Escape') closeToc()
    else return
    e.preventDefault()
  })

  // A horizontal swipe on the slide turns the page; vertical movement stays a scroll.
  let sx = 0
  let sy = 0
  let touching = false
  const stage = deck.querySelector<HTMLElement>('[data-slides]')
  stage?.addEventListener(
    'touchstart',
    (e) => {
      touching = e.touches.length === 1
      sx = e.touches[0].clientX
      sy = e.touches[0].clientY
    },
    { passive: true },
  )
  stage?.addEventListener(
    'touchend',
    (e) => {
      if (!touching) return
      touching = false
      const dx = e.changedTouches[0].clientX - sx
      const dy = e.changedTouches[0].clientY - sy
      if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1)
    },
    { passive: true },
  )

  // Contents: a column on wide screens, a drawer on narrow ones.
  const openToc = () => {
    toc?.setAttribute('data-drawer-open', '')
    scrim?.removeAttribute('hidden')
    tocOpen?.setAttribute('aria-expanded', 'true')
    toc?.querySelector<HTMLElement>('[aria-current]')?.focus()
  }
  function closeToc() {
    if (!toc?.hasAttribute('data-drawer-open')) return
    toc.removeAttribute('data-drawer-open')
    scrim?.setAttribute('hidden', '')
    tocOpen?.setAttribute('aria-expanded', 'false')
    tocOpen?.focus()
  }
  tocOpen?.addEventListener('click', openToc)
  tocClose?.addEventListener('click', closeToc)
  scrim?.addEventListener('click', closeToc)

  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]')
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return
    const i = indexOf(a.getAttribute('href')!.slice(1))
    if (i < 0) return
    e.preventDefault()
    const inDrawer = toc?.hasAttribute('data-drawer-open')
    if (inDrawer) {
      toc!.removeAttribute('data-drawer-open')
      scrim?.setAttribute('hidden', '')
      tocOpen?.setAttribute('aria-expanded', 'false')
    }
    show(i, { focus: true, push: true })
  })

  window.addEventListener('popstate', () => {
    const i = indexOf(decodeURIComponent(location.hash.slice(1)))
    show(i < 0 ? 0 : i)
    // A typed or pasted #id makes the browser scroll toward that slide's old place; undo it.
    window.scrollTo({ top: 0 })
  })

  const start = indexOf(decodeURIComponent(location.hash.slice(1)))
  show(start < 0 ? 0 : start)
  // The browser jumps to the slide's anchor, laid out as an article until now; start from the top instead.
  if (start >= 0) {
    history.scrollRestoration = 'manual'
    const top = () => window.scrollTo({ top: 0 })
    top()
    window.addEventListener('load', () => requestAnimationFrame(top), { once: true })
  }
} else {
  layoutAll()
}
