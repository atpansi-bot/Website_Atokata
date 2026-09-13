#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
mkdir -p src/data/walkthruism/source content/guides docs archive scripts/walkthruism

move_if() { [ -e "$1" ] && mv "$1" "$2" && echo "moved $1 → $2"; }

move_if games.json src/data/walkthruism/source/games.json || true
move_if games.csv src/data/walkthruism/source/games.csv || true
move_if ensure-catalog.mjs scripts/walkthruism/ensure-catalog.mjs || true
move_if ingest-local.mjs scripts/walkthruism/ingest-local.mjs || true
move_if DEPLOY.md docs/DEPLOY.md || true
move_if PIPELINE.md docs/PIPELINE.md || true

if [ -d source ]; then
  cp -n source/* src/data/walkthruism/source/ 2>/dev/null || true
  rm -rf source
  echo "merged source/ → src/data/walkthruism/source/"
fi
if [ -d wt-source ]; then
  cp -n wt-source/* src/data/walkthruism/source/ 2>/dev/null || true
  rm -rf wt-source
  echo "merged wt-source/"
fi

rm -rf public/walkthruism/data/games.bak public/walkthruism/data/_games_hide 2>/dev/null || true
echo "normalize-repo-layout: done"
