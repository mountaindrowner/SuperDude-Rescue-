#!/usr/bin/env bash
# build_itch.sh - packs the itch.io HTML5 upload.
#   dist/portion-control-<version>-itch.zip
# index.html sits at the ZIP ROOT (itch requires it), and only what the
# game actually loads goes in: index.html, play3d.html, version.json,
# src/, src3d/, vendor/, assets/, CREDITS.txt. Docs, concepts, tools and markdown stay out.
# Refuses to build if PC_BUILD and version.json disagree (the lockstep
# pair - a mismatch makes the self-healing loader reload forever-ish).
# v0.99.71 EDITIONS: EDITION=jungle bash tools/build_itch.sh packs the JUNGLE EDITION (only
# Jungle Island + only Danny, src3d/edition3d.js) as dist/portion-control-<version>-jungle-itch.zip.
set -euo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"

VER=$(sed -n "s/.*PC_BUILD = '\([0-9.]*\)'.*/\1/p" index.html | head -1)
JV=$(sed -n 's/.*"build": *"\([0-9.]*\)".*/\1/p' version.json | head -1)
if [ -z "$VER" ] || [ "$VER" != "$JV" ]; then
  echo "ERROR: index.html PC_BUILD ($VER) != version.json ($JV)" >&2
  exit 1
fi
# v0.82.0: play3d.html (MAIN STREET 3D) carries its own copy of the stamp
V3=$(sed -n "s/.*PC_BUILD = '\([0-9.]*\)'.*/\1/p" play3d.html | head -1)
if [ "$V3" != "$VER" ]; then
  echo "ERROR: play3d.html PC_BUILD ($V3) != index.html ($VER)" >&2
  exit 1
fi

ED="${EDITION:-}"
if [ -n "$ED" ] && ! grep -q "^  $ED: {" src3d/edition3d.js; then
  echo "ERROR: no edition '$ED' in src3d/edition3d.js" >&2
  exit 1
fi
OUT="$ROOT/dist/portion-control-$VER${ED:+-$ED}-itch.zip"
STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT

cp index.html play3d.html version.json CREDITS.txt "$STAGE"/
cp -r src src3d vendor assets "$STAGE"/
if [ -n "$ED" ]; then
  sed -i "s/^PC3.EDITION = null;/PC3.EDITION = PC3.EDITIONS['$ED'];/" "$STAGE/src3d/edition3d.js"
  grep -q "PC3.EDITIONS\['$ED'\]" "$STAGE/src3d/edition3d.js" || { echo "ERROR: could not set the edition" >&2; exit 1; }
fi
# v0.99.95 the claude.ai page holds 512 files: art nothing loads stays in the project but not in the build
# (the six skins are inside skin3d.js; VICTORIA, JOSH and NAYAH are hidden in front3d.js: take them off this list when they are back)
rm -f "$STAGE"/assets/art3d/skin_*.png "$STAGE"/assets/art3d/{victoria,josh,nayah}.png
# v1.0.9 (Mark: "take the 2D game out"): the download is the 3D game only; index.html?classic=1 still works in the project
node "$ROOT/tools/keep3d.js" "$STAGE"
find "$STAGE" \( -name '.DS_Store' -o -name '*.md' -o -name 'Thumbs.db' \) -delete

mkdir -p "$ROOT/dist"
rm -f "$OUT"
(cd "$STAGE" && zip -qr -X "$OUT" .)

FILES=$(cd "$STAGE" && find . -type f | wc -l | tr -d ' ')
RAW=$(du -sh "$STAGE" | cut -f1)
ZIPSZ=$(du -h "$OUT" | cut -f1)
echo "built $OUT"
echo "  version $VER${ED:+ ($ED edition)} | $FILES files | $RAW unpacked | $ZIPSZ zipped"
