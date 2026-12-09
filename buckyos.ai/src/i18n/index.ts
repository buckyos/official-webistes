// Two languages: English at the root, Simplified Chinese under /zh/. Every piece of copy is either a plain string
// (same in both) or a `{ en, zh }` pair; `tr` picks one. Adding a language means adding a key here, a route folder
// and the strings: the type makes a missing string a build error.

export const langs = ['en', 'zh'] as const
export type Lang = (typeof langs)[number]
export type Text = { en: string; zh: string }
export type Copy = string | Text

export const langMeta: Record<Lang, { html: string; label: string; og: string }> = {
  en: { html: 'en', label: 'English', og: 'en_US' },
  zh: { html: 'zh-CN', label: '简体中文', og: 'zh_CN' },
}

export const tr = (copy: Copy, lang: Lang): string => (typeof copy === 'string' ? copy : copy[lang])

/** Site path for a language: `/download/` stays as is in English and becomes `/zh/download/` in Chinese. */
export const href = (path: string, lang: Lang): string => {
  if (/^(https?:|mailto:|tel:|#)/.test(path)) return path
  const clean = path.startsWith('/') ? path : `/${path}`
  return lang === 'en' ? clean : `/zh${clean === '/' ? '/' : clean}`
}

/** The same page in the other language, from the current pathname. */
export const switchLang = (pathname: string, to: Lang): string => {
  const base = pathname.replace(/^\/zh(?=\/|$)/, '') || '/'
  // A missing page has no counterpart; send the reader to that language's home.
  return href(/^\/404(\.html|\/)?$/.test(base) ? '/' : base, to)
}

export const langFromPath = (pathname: string): Lang => (/^\/zh(\/|$)/.test(pathname) ? 'zh' : 'en')
