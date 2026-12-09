// @ts-check
import { defineConfig } from 'astro/config'
import { devApi } from './src/dev/api-dev.mjs'

// Static site. English at the root, Chinese under /zh/ (see src/i18n). The pages are served, together with the site
// API (/api/v1/...) and the admin API (/api/admin/v1/...), by the BuckyOS script host app in script-host/. The dev and
// preview servers start that same server in development mode and send /api/* to it (src/dev/api-dev.mjs).
export default defineConfig({
  site: 'https://buckyos.ai',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
  vite: { plugins: [devApi()] },
})
