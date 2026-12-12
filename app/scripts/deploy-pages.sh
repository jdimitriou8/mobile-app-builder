#!/usr/bin/env bash
# Publica la app web en la rama gh-pages (GitHub Pages). Uso: bash scripts/deploy-pages.sh
# Solo toca la rama gh-pages; el código en main no se modifica.
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build:web
REMOTE="$(git remote get-url origin)"
NAME="$(git config user.name || echo supplefit)"; MAIL="$(git config user.email || echo supplefit@example.invalid)"
TMP="$(mktemp -d)"
cp -a dist/. "$TMP"/
cd "$TMP"
git init -q -b gh-pages
git add -A
git -c user.name="$NAME" -c user.email="$MAIL" commit -q -m "deploy: app web $(date -u +%F\ %H:%M) UTC"
git push -f "$REMOTE" gh-pages 2>&1 | tail -2
rm -rf "$TMP"
