new web site for buckyos.ai

## Script Host PIKG

`pnpm run build:pikg` builds the Astro site, vendors the Deno HTTP server dependencies, and packs the Script Host application into `dapp_dist/`. It requires `deno` and `buckyos` on PATH, or their paths in `DENO` and `BUCKYOS_CLI`.

Sign a release with the Zone owner before installing it. When updating the app, increase the version in `dapp_meta/app.json` and the output filename in `dapp_meta/pikg.json`.

```sh
buckyos pikg sign dapp_dist/official-site.buckyos.ai-0.2.1.pikg --did did:web:buckyos.ai --key /secure/path/to/zone-owner.pem
```

For upgrades on buckyos.ai, publish the signed package's `APPDOC.jwt` to the Zone DID resolver before creating the installation plan. Verify that `https://buckyos.ai/1.0/identifiers/did:web:official-site.buckyos.ai?type=app` resolves to the updated AppDoc, then upgrade the existing `official-site.buckyos.ai@admin` instance. Both public hostnames route to that instance.

The packaged server serves English and Chinese pages and localized 404s, and answers the site API under `/api/` itself (support messages, the invite-code sale through PayPal, and the admin API). Its data lives in `$BUCKYOS_DATA_DIR/site.sqlite`. The admin pages are at `/admin/` and take an administrator account of the Zone; PayPal credentials, mail and the sale are set there. See `doc/开发说明.md` and `doc/site-api.md`.

Backend tests: `cd script-host && deno test -A test/`.


