// Links and contacts the site points at. Values marked "confirm before launch" are listed in the PRD's
// "发布前待确认" table; an empty string hides the link instead of showing a placeholder.

export const site = {
  url: 'https://buckyos.ai',
  /** Existing SN sign-in, account management and top-up. */
  snLogin: 'https://sn.buckyos.ai/',
  /** Developer documentation. */
  developers: 'https://buckyos.dev',
  /** Open-source project site (free internet, governance). PRD: ".org", confirm before launch. */
  projectSite: 'https://buckyos.org',
  github: 'https://github.com/buckyos/buckyos',
  /** Community chat. Empty until there is an official invite link to publish. */
  discord: '',
  /**
   * Feedback, waitlist and work-submission API (see doc/site-api.md). Same origin by default; set
   * PUBLIC_API_BASE at build time to point elsewhere. The dev server answers it with an in-memory mock.
   */
  apiBase: (import.meta.env.PUBLIC_API_BASE as string | undefined) || '/api',
}

/** North American support partner (enterprise page). Confirm the contact details before launch. */
export const supportPartner = {
  name: 'Fog Works, Inc.',
  url: 'https://fogworks.io',
  region: { en: 'United States', zh: '美国' },
  phone: '',
  email: '',
}
