# mobile-app-builder + app de prueba (Suplefit)
Proyecto final de Sistemas Inteligentes de Negocios Digitales.

- `skill/` — skill de IA general (estándar Agent Skills) que guía a un agente desde la idea de negocio hasta una app distribuible.
- `app/` — app creada **usando el skill** como caso de prueba (Suplefit, tienda de suplementos, Ecuador).
- `bitacora/` — bitácora de uso de IA y evidencias.
- `docs/` — documentos generados por el skill (caso de negocio, historias, arquitectura, pruebas).

## Instalar el skill (Claude Code)
```bash
git clone <URL-DEL-REPO> && mkdir -p ~/.claude/skills/mobile-app-builder && cp -r <repo>/skill/* ~/.claude/skills/mobile-app-builder/
```
Luego, en una carpeta vacía, abre Claude Code y escribe: *"Quiero crear una app para mi negocio"*.
En Codex, Cursor u otros agentes, copia `skill/` a la carpeta de skills del agente.

## Validar el skill
```bash
python3 skill/scripts/validate-skill.py skill
```
