#!/usr/bin/env bash
# Uso: log-bitacora.sh <bitacora.md> <etapa> <tipo> "<prompt/accion>" "<resultado>" "<correccion o ->"
set -euo pipefail
F="${1:?bitacora}"; shift
[ $# -ge 5 ] || { echo "Faltan argumentos"; exit 1; }
esc() { printf '%s' "$1" | tr '\n|' ' /'; }
N=$(( $(grep -c '^| [0-9]' "$F" || true) + 1 ))
printf '| %s | %s | %s | %s | %s | %s | %s |\n' "$N" "$(date +%F)" "$(esc "$1")" "$(esc "$2")" "$(esc "$3")" "$(esc "$4")" "$(esc "$5")" >> "$F"
echo "Registrado #$N"
