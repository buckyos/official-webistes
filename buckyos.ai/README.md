new web site for buckyos.ai

## Script Host PIKG

`pnpm run build:pikg` builds the Astro site, vendors the Deno HTTP server dependencies, and packs the Script Host application into `dapp_dist/`. It requires `deno` and `buckyos` on PATH, or their paths in `DENO` and `BUCKYOS_CLI`.

Sign a release with the Zone owner before installing it. When updating the app, increase the version in `dapp_meta/app.json` and the output filename in `dapp_meta/pikg.json`.

```sh
buckyos pikg sign dapp_dist/official-site.buckyos.ai-0.1.0.pikg --did did:web:buckyos.ai --key /secure/path/to/zone-owner.pem
```

For upgrades on buckyos.ai, publish the signed package's `APPDOC.jwt` to the Zone DID resolver before creating the installation plan. Verify that `https://buckyos.ai/1.0/identifiers/did:web:official-site.buckyos.ai?type=app` resolves to the updated AppDoc, then upgrade the existing `official-site.buckyos.ai@admin` instance. Both public hostnames route to that instance.

The packaged server serves English and Chinese pages and localized 404s. Until a production API is configured, its same-origin `/api/` endpoint returns HTTP 503. Set `PUBLIC_API_BASE` at build time to use the production service.
