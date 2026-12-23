#!/bin/sh
# Bygger prototyp/tre.js: three.js (MIT) med bara de delar som spelets 3D-filer (FILER nedan) använder, komprimerat.
# Mycket mindre att ladda ner och läsa in än hela biblioteket. Kör om skriptet om de börjar använda något nytt ur THREE.
#   sh prototyp/verktyg/bygg_tre.sh        (kräver node och npm)
set -e
cd "$(dirname "$0")/.."
UT="$PWD/tre.js"
FILER="pov3d.js spomodell.js haj.js boss.js bosseffekter.js sagaeffekter.js pokal3d.js bat3d.js batsaker.js batsaker-varldar.js batscen.js batvy.js natur.js film.js vader.js"
NAMN=$(grep -oh 'THREE\.[A-Za-z0-9]*' $FILER | sed 's/THREE\.//' | sort -u | paste -sd, -)
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
cd "$TMP"
npm init -y >/dev/null
npm install --silent --no-audit --no-fund three@0.188.0 esbuild@0.25
echo "export { $NAMN } from 'three';" > in.js
npx esbuild in.js --bundle --minify --format=esm --target=es2020 --legal-comments=inline --outfile="$UT"
