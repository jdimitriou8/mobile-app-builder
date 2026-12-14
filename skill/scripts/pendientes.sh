#!/usr/bin/env bash
# Uso: pendientes.sh [docs/ficha-del-proyecto.md]
# Muestra los datos que siguen «Pendiente de confirmar». Sale con 1 si hay alguno (para no avanzar de etapa).
F="${1:-docs/ficha-del-proyecto.md}"
[ -f "$F" ] || { echo "No existe $F"; exit 2; }
if grep -n "Pendiente de confirmar" "$F" | grep -v '^[0-9]*:Cada dato\|^[0-9]*:Estado:'; then
  echo "HAY DATOS PENDIENTES"; exit 1
fi
echo "OK: no hay datos pendientes"
