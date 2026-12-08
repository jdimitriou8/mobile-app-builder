#!/usr/bin/env bash
# Uso: init-project.sh <carpeta-del-proyecto>
# Crea la estructura base y la bitácora. Ejecutar desde cualquier lugar.
set -euo pipefail
DEST="${1:?Indica la carpeta del proyecto}"
SK="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$DEST"/{app,docs/prototipo,bitacora/evidencias}
[ -f "$DEST/bitacora/BITACORA.md" ] || cp "$SK/assets/BITACORA-plantilla.md" "$DEST/bitacora/BITACORA.md"
[ -f "$DEST/docs/caso-de-negocio.md" ] || cp "$SK/assets/caso-negocio-plantilla.md" "$DEST/docs/caso-de-negocio.md"
[ -d "$DEST/.git" ] || git -C "$DEST" init -q
echo "Proyecto listo en $DEST"
