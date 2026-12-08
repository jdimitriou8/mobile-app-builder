#!/usr/bin/env bash
# Uso: scan-secrets.sh [carpeta]  — busca claves comunes en el código. Sale con 1 si encuentra algo.
DIR="${1:-.}"
PAT='(sk-ant-[A-Za-z0-9_-]{10,}|sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,}|service_role|SUPABASE_SERVICE|-----BEGIN [A-Z ]*PRIVATE KEY|(api[_-]?key|secret|token)["'"'"' ]*[:=]["'"'"' ]*[A-Za-z0-9_\-]{20,})'
if grep -RInE --exclude-dir={node_modules,.git,dist,.expo} --exclude='*.lock' --exclude=scan-secrets.sh "$PAT" "$DIR"; then
  echo "POSIBLES SECRETOS ENCONTRADOS"; exit 1
fi
echo "OK: sin secretos evidentes"
