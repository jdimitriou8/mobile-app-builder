#!/usr/bin/env bash
# Prueba el comportamiento de los scripts del skill (no supone Git ni GitHub). Uso: probar-skill.sh
set -uo pipefail
SK="$(cd "$(dirname "$0")/.." && pwd)"; T="$(mktemp -d)"; fallos=0
ok(){ echo "OK   $1"; }; mal(){ echo "FALLA $1"; fallos=1; }
bash "$SK/scripts/init-project.sh" "$T/p" >/dev/null
[ -d "$T/p/docs" ] && [ -f "$T/p/docs/ficha-del-proyecto.md" ] && [ -f "$T/p/bitacora/BITACORA.md" ] && ok "init crea docs, ficha y bitácora" || mal "init no creó la estructura"
[ ! -d "$T/p/.git" ] && ok "init NO crea Git por su cuenta" || mal "init creó .git sin que el usuario lo eligiera"
bash "$SK/scripts/init-project.sh" "$T/g" --git >/dev/null; [ -d "$T/g/.git" ] && ok "init --git sí crea Git cuando se pide" || mal "init --git no creó Git"
bash "$SK/scripts/pendientes.sh" "$T/p/docs/ficha-del-proyecto.md" >/dev/null && mal "pendientes debió fallar con la ficha vacía" || ok "pendientes detecta datos pendientes"
sed 's/Pendiente de confirmar/Confirmado/' "$T/p/docs/ficha-del-proyecto.md" > "$T/ok.md"; bash "$SK/scripts/pendientes.sh" "$T/ok.md" >/dev/null && ok "pendientes pasa cuando todo está confirmado" || mal "pendientes falló con todo confirmado"
bash "$SK/scripts/log-bitacora.sh" "$T/p/bitacora/BITACORA.md" 0 DECISION "Guardar en carpeta" "Elegido por el usuario" "-" >/dev/null && grep -q "Guardar en carpeta" "$T/p/bitacora/BITACORA.md" && ok "bitácora registra decisiones" || mal "bitácora no registró"
mkdir -p "$T/p/app" && echo "export const k = '$(printf 'sk-%s' 'ant-abcdefghijklmnopqrstuvwxyz123456')'" > "$T/p/app/x.ts"
bash "$SK/scripts/scan-secrets.sh" "$T/p" >/dev/null && mal "el escáner no detectó una clave de prueba" || ok "el escáner detecta una clave de prueba"
rm "$T/p/app/x.ts"; bash "$SK/scripts/scan-secrets.sh" "$T/p" >/dev/null && ok "el escáner pasa sin claves" || mal "el escáner falló sin claves"
if command -v zip >/dev/null; then bash "$SK/scripts/respaldo-zip.sh" "$T/p" etapa0 >/dev/null && ls "$T"/respaldos/*.zip >/dev/null 2>&1 && ok "respaldo-zip guarda una copia fechada" || mal "respaldo-zip no creó el zip"; fi
rm -rf "$T"; exit $fallos
