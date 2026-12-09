// Drives every [data-wizard] on the page (the header's dialog and the inline one on /start/).

const platform = (): 'windows' | 'mac' | 'other' => {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string; mobile?: boolean } }
  const p = (nav.userAgentData?.platform || navigator.platform || navigator.userAgent || '').toLowerCase()
  if (/iphone|ipad|ipod|android/.test(navigator.userAgent.toLowerCase())) return 'other'
  if (p.includes('win')) return 'windows'
  if (p.includes('mac')) return navigator.maxTouchPoints > 1 ? 'other' : 'mac'
  return 'other'
}

const isPhone = () =>
  /android|iphone|ipod|mobile/i.test(navigator.userAgent) || window.matchMedia('(pointer: coarse) and (max-width: 820px)').matches

function setup(root: HTMLElement) {
  const steps = [...root.querySelectorAll<HTMLElement>('.wz-step')]
  const back = root.querySelector<HTMLButtonElement>('[data-wz-back]')
  const history: string[] = []

  const show = (step: string, focus = true) => {
    root.dataset.step = step
    for (const s of steps) s.hidden = s.dataset.for !== step
    if (back) back.hidden = history.length === 0
    if (focus) root.querySelector<HTMLElement>(`.wz-step[data-for="${step}"] .wz-title`)?.focus({ preventScroll: true })
  }

  const go = (step: string) => {
    history.push(root.dataset.step || 'device')
    show(step)
  }

  root.addEventListener('click', (e) => {
    const target = (e.target as HTMLElement).closest<HTMLElement>('[data-go]')
    if (target) go(target.dataset.go!)
  })
  back?.addEventListener('click', () => {
    const prev = history.pop()
    if (prev) show(prev)
  })

  const os = platform()
  if (os !== 'other') root.querySelector(`[data-os="${os}"] .detected`)?.removeAttribute('hidden')
  if (isPhone()) root.querySelectorAll<HTMLElement>('[data-phone-only]').forEach((el) => (el.hidden = false))

  for (const btn of root.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
    btn.addEventListener('click', async () => {
      const url = new URL(btn.dataset.copy!, location.origin).toString()
      const label = btn.querySelector<HTMLElement>('[data-copy-label]')
      const original = label?.textContent ?? ''
      try {
        await navigator.clipboard.writeText(url)
        if (label) label.textContent = root.dataset.lang === 'zh' ? '链接已复制' : 'Link copied'
      } catch {
        // Clipboard blocked: show the link itself so it can be copied by hand.
        if (label) label.textContent = url
      }
      if (label) window.setTimeout(() => (label.textContent = original), 2400)
    })
  }

  const reset = () => {
    history.length = 0
    show('device', false)
  }

  // /start/?os=windows opens on that download, with the two questions behind the back button.
  const wanted = new URLSearchParams(location.search).get('os')
  if (root.classList.contains('wizard--inline') && (wanted === 'windows' || wanted === 'mac')) {
    history.push('device', 'os')
    show(`dl-${wanted}`, false)
  }

  return { reset }
}

const wizards = new Map<HTMLElement, { reset: () => void }>()
document.querySelectorAll<HTMLElement>('[data-wizard]').forEach((el) => wizards.set(el, setup(el)))

const dialog = document.querySelector<HTMLDialogElement>('dialog[data-start-dialog]')
if (dialog) {
  const wizard = dialog.querySelector<HTMLElement>('[data-wizard]')!
  document.addEventListener('click', (e) => {
    const trigger = (e.target as HTMLElement).closest<HTMLAnchorElement>('[data-start-wizard]')
    if (!trigger || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    wizards.get(wizard)?.reset()
    document.documentElement.classList.remove('menu-open')
    dialog.showModal()
    wizard.querySelector<HTMLElement>('.wz-title')?.focus({ preventScroll: true })
  })
  dialog.querySelector('[data-wz-close]')?.addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close()
  })
}

export {}
