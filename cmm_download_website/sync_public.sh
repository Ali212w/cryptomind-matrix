#!/usr/bin/env bash
# Build helper: populate cmm_download_website/public/ from the canonical
# CMM source under code/cmm_system/ and the documents under docs/.
#
# Run this before deploying the static download site. The contents of
# public/ are intentionally NOT committed to git — code/cmm_system/ is the
# single source of truth.

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HERE/.." && pwd)"
SRC="$ROOT/code/cmm_system"
DST="$HERE/public"

echo "Syncing $SRC -> $DST"
mkdir -p "$DST"
rsync -a --delete \
  --exclude='__pycache__' \
  --exclude='*.pyc' \
  "$SRC/" "$DST/"

# Also stage Arabic docs that the site exposes.
for doc in "دليل_الاستخدام_السريع.md" "دليل_التحميل_المفصل.md"; do
  if [[ -f "$ROOT/docs/$doc" ]]; then
    cp "$ROOT/docs/$doc" "$DST/"
  fi
done

# Build a downloadable archive at /public/cmm_system.zip (script.js expects
# a zip at /public/<name>.zip).
( cd "$DST" && zip -qr cmm_system.zip . -x "*.zip" )

echo "Done. public/ contents:"
ls -la "$DST"
