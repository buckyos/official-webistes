// @ts-check
import { defineConfig } from 'astro/config'
import { devApi } from './src/dev/api-mock.mjs'

// Static site. English at the root, Chinese under /zh/ (see src/i18n). The dev and preview servers answer the
// site API (/api/v1/...) with an in-memory mock so forms can be tried locally; production points PUBLIC_API_BASE at
// the real service (doc/site-api.md).
export default defineConfig({
  site: 'https://buckyos.ai',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
  vite: { plugins: [devApi()] },
})
