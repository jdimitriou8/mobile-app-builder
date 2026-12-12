# mobile-app-builder + app de prueba (Suplefit)
Proyecto final de Sistemas Inteligentes de Negocios Digitales.

- `skill/` — skill de IA general (estándar Agent Skills) que guía a un agente desde la idea de negocio hasta una app distribuible.
- `app/` — app creada **usando el skill** como caso de prueba (Suplefit, tienda de suplementos, Ecuador).
- `bitacora/` — bitácora de uso de IA y evidencias.
- `docs/` — documentos generados por el skill (caso de negocio, historias, arquitectura, pruebas).

## Instalar el skill
**Opción A: app de Claude (claude.ai).** Descarga `dist/mobile-app-builder.zip`, ve a Plugins (Settings → Capabilities → Skills) y sube el .zip. Luego, en un chat nuevo, escribe `/mobile-app-builder` y *"Quiero crear una app para mi negocio"*.

**Opción B: Claude Code local.**
```bash
mkdir -p ~/.claude/skills/mobile-app-builder && cp -r skill/* ~/.claude/skills/mobile-app-builder/
```

**Opción C: otros agentes (Codex, Cursor, etc.).** Copia la carpeta `skill/` a la carpeta de skills del agente, o pega el contenido de `skill/SKILL.md` como instrucciones y deja que el agente lea `skill/references/` cuando lo necesite.

## Estado del proyecto
- **Avance 1:** caso de negocio (`docs/caso-de-negocio.pdf`), 16 historias de usuario, boceto clicable (`docs/prototipo/index.html`), arquitectura, skill v1.3, bitácora y evidencias.
- **App publicada (PWA):** https://jdimitriou8.github.io/mobile-app-builder/ · ficha y distribución: `docs/distribucion.md` · guía para testers: `docs/guia-testers.md` · métricas: `docs/metricas.md`.
- Avances 2 y 3: la app se construye en `app/` (Expo + Supabase, distribuida como PWA). Cuentas y datos en la nube: `supabase/` y `docs/supabase-nube.md`. Pruebas: `docs/pruebas.md`.

## Validar el skill
```bash
python3 skill/scripts/validate-skill.py skill
```
