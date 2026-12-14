#!/usr/bin/env bash
# Uso: init-project.sh <carpeta-del-proyecto> [--git]
# Crea la estructura base, la bitácora y la ficha del proyecto sin pisar lo existente.
# NO inicia Git a menos que se pase --git (solo si el usuario eligió Git/GitHub en la Etapa 0).
set -euo pipefail
DEST="${1:?Indica la carpeta del proyecto}"
SK="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$DEST"/{app,docs/prototipo,bitacora/evidencias}
[ -f "$DEST/bitacora/BITACORA.md" ] || cp "$SK/assets/BITACORA-plantilla.md" "$DEST/bitacora/BITACORA.md"
[ -f "$DEST/docs/caso-de-negocio.md" ] || cp "$SK/assets/caso-negocio-plantilla.md" "$DEST/docs/caso-de-negocio.md"
[ -f "$DEST/docs/ficha-del-proyecto.md" ] || cp "$SK/assets/ficha-proyecto-plantilla.md" "$DEST/docs/ficha-del-proyecto.md"
if [ "${2:-}" = "--git" ] && [ ! -d "$DEST/.git" ]; then git -C "$DEST" init -q; fi
echo "Proyecto listo en $DEST"
