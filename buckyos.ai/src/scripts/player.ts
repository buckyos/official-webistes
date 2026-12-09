// The scenario player: [data-play="<slug>"] opens the dialog with that scenario's slides (see Walkthroughs.astro).

const SLIDE_MS = 5500

const dialog = document.querySelector<HTMLDialogElement>('dialog[data-player]')

if (dialog) {
  const stage = dialog.querySelector<HTMLElement>('[data-stage]')!
  const bars = dialog.querySelector<HTMLElement>('[data-bars]')!
  const title = dialog.querySelector<HTMLElement>('[data-title]')!
  const caption = dialog.querySelector<HTMLElement>('[data-caption]')!
  const more = dialog.querySelector<HTMLAnchorElement>('[data-more]')!
  const toggle = dialog.querySelector<HTMLButtonElement>('[data-toggle]')!
  const toggleLabel = dialog.querySelector<HTMLElement>('[data-toggle-label]')!

  let slides: HTMLElement[] = []
  let index = 0
  let elapsed = 0
  let last = 0
  let frame = 0
  let playing = false

  const setPlaying = (on: boolean) => {
    playing = on
    dialog.classList.toggle('paused', !on)
    toggleLabel.textContent = on ? toggle.dataset.labelPause! : toggle.dataset.labelPlay!
    cancelAnimationFrame(frame)
    if (on) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }

  const paint = () => {
    const spans = [...bars.children] as HTMLElement[]
    spans.forEach((span, i) => {
      span.classList.toggle('done', i < index)
      const fill = span.firstElementChild as HTMLElement
      fill.style.width = i === index ? `${Math.min(100, (elapsed / SLIDE_MS) * 100)}%` : ''
    })
  }

  const showSlide = (i: number) => {
    index = Math.max(0, Math.min(slides.length - 1, i))
    elapsed = 0
    stage.replaceChildren(slides[index])
    caption.textContent = slides[index].dataset.caption ?? ''
    paint()
    if (slides[index].hasAttribute('data-video')) {
      setPlaying(false)
      slides[index].querySelector('video')?.play().catch(() => undefined)
    }
  }

  function tick(now: number) {
    elapsed += now - last
    last = now
    if (elapsed >= SLIDE_MS) {
      if (index >= slides.length - 1) {
        elapsed = SLIDE_MS
        paint()
        setPlaying(false)
        return
      }
      showSlide(index + 1)
    } else paint()
    frame = requestAnimationFrame(tick)
  }

  const open = (slug: string) => {
    const tpl = document.querySelector<HTMLTemplateElement>(`template[data-walkthrough="${slug}"]`)
    if (!tpl) return false
    slides = [...(tpl.content.cloneNode(true) as DocumentFragment).querySelectorAll<HTMLElement>('.slide')]
    title.textContent = tpl.dataset.title ?? ''
    more.href = tpl.dataset.href ?? '#'
    bars.replaceChildren(...slides.map(() => Object.assign(document.createElement('span'), { innerHTML: '<i></i>' })))
    dialog.showModal()
    showSlide(0)
    setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches && !slides[0].hasAttribute('data-video'))
    return true
  }

  document.addEventListener('click', (e) => {
    const trigger = (e.target as HTMLElement).closest<HTMLElement>('[data-play]')
    if (!trigger) return
    if (open(trigger.dataset.play!)) e.preventDefault()
  })

  dialog.querySelector('[data-close]')!.addEventListener('click', () => dialog.close())
  dialog.querySelector('[data-prev]')!.addEventListener('click', () => {
    showSlide(index - 1)
    if (playing) setPlaying(true)
  })
  dialog.querySelector('[data-next]')!.addEventListener('click', () => {
    showSlide(index + 1)
    if (playing) setPlaying(true)
  })
  toggle.addEventListener('click', () => {
    if (!playing && index === slides.length - 1 && elapsed >= SLIDE_MS) showSlide(0)
    setPlaying(!playing)
  })
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') dialog.querySelector<HTMLButtonElement>('[data-next]')!.click()
    if (e.key === 'ArrowLeft') dialog.querySelector<HTMLButtonElement>('[data-prev]')!.click()
  })
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close()
  })
  dialog.addEventListener('close', () => {
    setPlaying(false)
    stage.replaceChildren()
    slides = []
  })
}

export {}
