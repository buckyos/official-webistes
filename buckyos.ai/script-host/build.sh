#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
root=$(pwd)
stage="$root/.pikg/script"
deno=${DENO:-deno}
buckyos=${BUCKYOS_CLI:-buckyos}
pnpm run build
rm -rf -- "$stage"
mkdir -p "$stage"
cp script-host/main.ts script-host/deno.json script-host/deno.lock "$stage/"
cp -R script-host/lib "$stage/lib"
cp -R dist "$stage/www"
(cd "$stage" && "$deno" cache --frozen main.ts && "$deno" check --frozen main.ts)
"$buckyos" pikg doctor dapp_meta
"$buckyos" pikg build dapp_meta
"$buckyos" pikg pack dapp_dist
