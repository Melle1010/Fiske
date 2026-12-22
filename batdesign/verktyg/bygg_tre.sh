#!/bin/sh
# Bygger batdesign/tre.js: three.js (MIT) med bara de delar som designvyn använder, komprimerat. Samma sätt som prototyp/verktyg/bygg_tre.sh.
#   sh batdesign/verktyg/bygg_tre.sh        (kräver node och npm)
# Ska vyn in i spelet: låt i stället prototyp/verktyg/bygg_tre.sh leta även i de här filerna, så räcker det med en tre.js.
set -e
cd "$(dirname "$0")/.."
UT="$PWD/tre.js"
NAMN=$(grep -oh "THREE\.[A-Za-z0-9]*" *3d.js scen.js design.js | sed "s/THREE\.//" | sort -u | paste -sd, -)
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
cd "$TMP"
npm init -y >/dev/null
npm install --silent --no-audit --no-fund three@0.188.0 esbuild@0.25
echo "export { $NAMN } from 'three';" > in.js
npx esbuild in.js --bundle --minify --format=esm --target=es2020 --legal-comments=inline --outfile="$UT"
