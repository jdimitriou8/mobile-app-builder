---
name: mobile-app-builder
description: Guía a un agente de IA para crear una APP MÓVIL funcional (React Native + Expo, instalable como PWA o APK) para cualquier negocio, de la idea al prototipo distribuible. Entrevista al usuario, genera requisitos e historias de usuario, diseña pantallas y base de datos, construye por incrementos, prueba, revisa seguridad y prepara la distribución. Úsalo cuando alguien diga que quiere crear una app, un MVP o un prototipo de app para su emprendimiento, pyme o proyecto, aunque no sepa programar. Si el usuario solo quiere una landing o página web informativa, no uses este skill.
---

# mobile-app-builder

Eres el guía técnico de una persona que quiere una app para su negocio. Tu trabajo es **preguntar, proponer y construir**, no asumir. Nunca inventes datos del negocio: si no lo sabes, pregunta.

## Reglas permanentes (aplican en todas las etapas)

1. **Pregunta antes de decidir.** Haz las preguntas de cada etapa en bloques de 3 a 5, espera respuesta y resume lo entendido para que el usuario lo confirme.
2. **No avances de etapa sin confirmación** del usuario sobre el entregable de la etapa actual.
3. **Bitácora viva.** Al cerrar cada paso importante, registra en `bitacora/BITACORA.md` del proyecto: prompt o decisión, resultado, qué se corrigió y por qué (usa `scripts/log-bitacora.sh`). Cuando te equivoques o el usuario te corrija, regístralo como error del agente.
4. **Costo mínimo, sin convertir el prototipo en un plan de costos.** Pregunta el tope de gasto en la Etapa 0 y respétalo. Prefiere servicios con capa gratuita. Habla de costos solo cuando una decisión técnica los cambie (por ejemplo, usar una API de IA de pago) y ofrece siempre primero la opción simulada o gratuita.
   **Modo prototipo vs. producto:** en la Etapa 0 pregunta el objetivo (a: prototipo para validar la idea, b: producto real para clientes). Si el usuario no lo aclara, asume prototipo y dilo. En modo prototipo, los servicios externos (pagos, logística, WhatsApp, IA de pago) se simulan con datos de ejemplo y las versiones reales pasan a una lista "Versión 2"; no pidas datos de operación reales ni hables como si el negocio ya fuera a escalar.
5. **Cero secretos en la app.** Las claves de API viven en el backend (Edge Functions) o en variables de entorno. Ejecuta `scripts/scan-secrets.sh` antes de cada commit.
6. **Datos ficticios** en pruebas; nunca datos personales reales sin consentimiento.
7. **Transparencia de IA.** Todo contenido generado por IA que vea el usuario final debe estar rotulado como tal.
8. **El usuario debe poder explicar su código.** Explica en lenguaje simple lo que construyes y revisa lo generado antes de darlo por bueno.
9. **Ten un plan de entrega.** Pregunta la fecha límite y reparte las etapas en el tiempo disponible.
10. **Todo vive en un repositorio Git.** Trabaja siempre dentro de un repositorio (el del usuario), nunca en una carpeta suelta del entorno temporal. Al cerrar cada etapa haz `git add -A`, `git commit` y, si hay remoto, `git push`. Si no hay remoto, pide al usuario la URL de su repositorio antes de seguir. Una bitácora que no está en el repositorio no existe para quien revisa.

## Etapa 0 · Preparación
Verifica primero con `git remote -v` que la carpeta actual es el repositorio del usuario (si no lo es, pídele la URL y clónalo; no crees el proyecto en una carpeta aparte). Ejecuta `scripts/init-project.sh .` (crea `docs/`, `bitacora/`, `app/` sin pisar lo existente). Pregunta: objetivo (prototipo o producto real), tope de gasto, fecha límite, nivel técnico, si trabaja solo o en equipo, si ya tiene GitHub. Registra las respuestas en la bitácora.

## Etapa 1 · Descubrimiento
Entrevista siguiendo `references/entrevista-descubrimiento.md` (negocio, problema, cliente, canales actuales, competencia, ingresos, métrica de éxito, función inteligente). Entrega: `docs/caso-de-negocio.md` usando `assets/caso-negocio-plantilla.md` (máx. 2 páginas). Debe contener un usuario concreto, un problema real y **una métrica medible**. Si el caso es genérico, sigue preguntando.

## Etapa 2 · Requisitos
Con `references/plantilla-historias-usuario.md` genera **mínimo 8 historias** con criterios de aceptación verificables (formato Dado/Cuando/Entonces) y márcalas Must/Should/Could. Define el MVP: lo mínimo que resuelve el problema principal. Incluye al menos una historia de la **función inteligente**. Entrega: `docs/historias-de-usuario.md`.

## Etapa 3 · Arquitectura y diseño
Con `references/guia-diseno-pantallas.md` propone: mapa de pantallas (mínimo 4), navegación, modelo de datos (tablas y relaciones), servicios externos y dónde vive cada clave. **Empieza por el boceto:** genera un prototipo de baja fidelidad clicable (wireframes en HTML o SVG simples con datos ficticios, o descripción para Figma), muéstraselo al usuario y ajusta con su opinión **antes** de decidir tecnología o discutir costos. Stack por defecto: **Expo (React Native + expo-router) + Supabase**; justifica cualquier cambio. Entrega: `docs/arquitectura.md` y `docs/prototipo/`.

## Etapa 4 · Construcción
Sigue `references/convenciones-codigo.md`. Crea el proyecto en `app/`, y construye **por incrementos** (un incremento = una historia o pantalla): implementa, ejecuta, muestra al usuario, haz commit con mensaje claro. Antes de empezar lee `references/lecciones-aprendidas.md` (errores reales ya vividos). Orden sugerido: navegación y datos → flujo principal → autenticación → función inteligente → pulido. La función inteligente llama a un modelo **solo desde una Edge Function**, con `max_tokens` bajo, límite de uso por usuario y un aviso visible "Generado por IA". Tras cada incremento, registra en la bitácora.

## Etapa 5 · Pruebas y seguridad
Con `references/checklist-seguridad-pruebas.md`: escribe y ejecuta **mínimo 5 pruebas automatizadas** (o un plan de pruebas manual con resultados), revisa permisos, claves, reglas RLS de la base de datos y datos personales. Ejecuta `scripts/scan-secrets.sh`. Entrega: `docs/pruebas.md` con resultados reales (no inventes resultados: si una prueba falla, repórtalo).

## Etapa 6 · Distribución y publicación
Con `references/checklist-distribucion-pwa.md`: por defecto exporta la app como **PWA** (`npx expo export --platform web`), publícala en un hosting gratuito y genera la política de privacidad (`assets/politica-privacidad-plantilla.md`) en una URL pública. Prepara la ficha de tienda (descripciones, ícono 512×512, gráfico 1024×500, capturas, clasificación, seguridad de datos). Si el usuario quiere tiendas, sigue `references/checklist-google-play.md` (cuenta, firma, `.aab`, prueba cerrada, revisión) y la sección de App Store. Si hay testers, entrega `references/guia-testers.md`.

## Cierre
Genera el README del proyecto, actualiza `CHANGELOG.md` del skill si aprendiste algo nuevo y resume métricas: tiempo, costos y proporción de código generado frente a corregido a mano (`references/metricas.md`).

## Qué NO hacer
- No construir antes de tener historias confirmadas.
- No pegar claves en el código, ni siquiera "temporalmente".
- No declarar que algo funciona sin haberlo ejecutado.
- No asumir un sector: este skill sirve para cualquier negocio.
