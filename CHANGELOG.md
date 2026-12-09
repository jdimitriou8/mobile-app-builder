# CHANGELOG del skill mobile-app-builder
## v1.0 (2026-12-07)
- Primera versión: 6 etapas + etapa 0 y cierre; 9 referencias, 3 scripts, 3 plantillas.
- Decisión: distribución por defecto como PWA; tiendas opcionales (motivo: indicación del docente y plazo).

## v1.1 (2026-12-08)
- Primera prueba real: al escribir "Quiero crear una app para mi negocio" se activó otro skill instalado en el entorno (landing-negocio) en lugar de este. Causa: la descripción era demasiado genérica.
- Cambio: la descripción ahora dice "APP MÓVIL", menciona MVP/prototipo y excluye explícitamente landings y sitios web.
- Se documenta que el skill también puede invocarse a mano con `/mobile-app-builder`.
- Se añade `dist/mobile-app-builder.zip` (SKILL.md dentro de la carpeta mobile-app-builder) para subir el skill desde Settings → Capabilities → Skills.

## v1.2 (2026-12-08)
- Segunda prueba real: el skill se activó y entrevistó bien, pero creó el proyecto en una carpeta temporal del entorno (/home/user/supplefit) y no en el repositorio, por lo que la bitácora no llegaba a GitHub.
- Cambio: nueva regla permanente 10 (todo vive en un repositorio Git, commit y push al cerrar cada etapa) y la Etapa 0 verifica `git remote -v` antes de crear nada.

## v1.3 (2026-12-09)
- Tercera prueba: el skill entrevistó bien, pero habló de costos y de "caso real" demasiado pronto (por ejemplo, advirtió que una IA real puede costar), cuando el estudiante solo quería ver un prototipo.
- Cambio: la Etapa 0 pregunta el objetivo (prototipo o producto); en modo prototipo los servicios externos se simulan y los costos solo se mencionan cuando una decisión los cambia; la Etapa 3 empieza con un boceto clicable que el usuario valida antes de elegir tecnología.
