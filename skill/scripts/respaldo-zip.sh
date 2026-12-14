#!/usr/bin/env bash
# Uso: respaldo-zip.sh <carpeta-del-proyecto> [etapa]
# Para quien NO usa Git/GitHub: guarda una copia comprimida y fechada del proyecto (sin node_modules ni carpetas pesadas).
set -euo pipefail
DIR="${1:?Indica la carpeta del proyecto}"; ETAPA="${2:-etapa}"
OUT="$(cd "$DIR/.." && pwd)/respaldos"; mkdir -p "$OUT"
NOMBRE="$(basename "$(cd "$DIR" && pwd)")-$ETAPA-$(date +%Y%m%d-%H%M).zip"
(cd "$DIR/.." && zip -qr "$OUT/$NOMBRE" "$(basename "$(cd "$DIR" && pwd)")" -x '*/node_modules/*' '*/.git/*' '*/dist/*' '*/.expo/*')
echo "Copia guardada en $OUT/$NOMBRE"
