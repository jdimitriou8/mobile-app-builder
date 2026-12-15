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

## v1.4 (2026-12-12)
- Cuarta prueba real (proyecto SUPPLEFIT, 6 incrementos con Expo + Supabase): el flujo funcionó, pero aparecieron errores evitables que ahora quedan documentados: `expo install` bloqueado por la red, `+html.tsx` que borra el JavaScript, el cliente de Supabase que rompe la exportación web en el servidor, tablas sin permisos cuando no se activa el acceso automático a la API, y el escáner de secretos que marca palabras en comentarios.
- Cambio: nuevo `references/lecciones-aprendidas.md` (10 lecciones) y la Etapa 4 lo menciona. Se actualiza `dist/mobile-app-builder.zip`.
- Aprendizaje de proceso: probar las reglas RLS en un PostgreSQL local (con roles simulados y una prueba de "mutación") encontró fallos que una revisión a ojo no vería, y la demo debe separarse de la base real desde el diseño.
- Aprendizaje de proceso: el usuario no técnico detecta fallos de lógica de negocio al probar (avisos que seguían visibles, quién reporta una demora, datos de ejemplo que aparecían sin pedirlos); conviene mostrar cada incremento publicado y pedir que lo pruebe antes de seguir.

## v1.5 (2026-12-12)
- Quinta prueba real (Incremento 7 de SUPPLEFIT): probar contra la base real encontró un fallo que mis pruebas con base simulada no vieron («Marcar como atendida» no hacía nada). Aprendizaje: nunca tragarse errores con `.catch(() => {})`; todo botón que llama a la nube debe mostrar el mensaje real del servidor.
- Aprendizaje: las pantallas que se abren «encima» de las pestañas pierden la barra inferior; si el usuario pide que sea permanente, se dibuja una barra por rol en el layout raíz.
- Aprendizaje: cuando el cliente necesita ver algo que escribe el dueño (respuestas), diseñar desde el inicio la lectura por RLS «solo lo mío» y probarla con dos clientes.

## v1.6 (2026-12-12)
- Sexta prueba real (SUPPLEFIT en iPhone instalado como PWA): el contenido quedaba pegado al reloj y a los bordes. Causa: Expo exporta el viewport sin `viewport-fit=cover`, así que el iPhone no informa las zonas seguras y `env(safe-area-inset-*)` vale 0.
- Cambio: la Etapa 6 (PWA) debe agregar `viewport-fit=cover` y `apple-mobile-web-app-status-bar-style=black-translucent`, usar márgenes laterales ≥18 px y una barra inferior flotante (posición absoluta) con espacio reservado al final de cada pantalla. Probar el diseño en un iPhone real o emulado ANTES de dar por cerrada la distribución.
- Aprendizaje: una prueba en navegador de escritorio no revela problemas de zonas seguras; hay que avisar al usuario que lo verifique en su celular.
- Corrección v1.6 (mismo día): en iPhone real la librería de zonas seguras devolvió 0 en web. Regla: en web, pedir las zonas seguras con CSS `env(safe-area-inset-*)` (calc) y fijar `html/body` para que no se desplace la página entera; probar con `Emulation.setSafeAreaInsetsOverride` de Chrome para simular el notch.
- v1.6 (revisión del zip): `references/lecciones-aprendidas.md` ahora tiene 15 lecciones (11–15: errores visibles, lectura por RLS, barra permanente, PWA en iPhone, notch simulado) y el checklist de distribución PWA incluye los pasos de iPhone. `dist/mobile-app-builder.zip` regenerado.
- v1.6 (prueba con usuarios, 2026-12-13): un compañero encontró (1) opción de envío duplicada, (2) un asistente que confundía envíos con precios y (3) textos cortados en Safari de escritorio. Aprendizajes: una decisión por pedido (envío) se pide una sola vez, al final; en asistentes por reglas el tema más específico (envíos) se evalúa antes que el más general (precios) y el «no sé» debe decirse claro y registrarse; probar también en escritorio y usar alturas mínimas e interlineado explícito en textos pequeños.

## v1.7 (2026-12-14)
- Pruebas con 9 compañeros (SUS promedio 93.6; muestra pequeña y posible sesgo de cortesía). Hallazgos corregidos: asistente ante riesgos de salud (advertir y consultar al médico, sin recomendar productos), menos texto por pantalla de producto (secciones desplegables y tarjetas cortas), más productos de ejemplo y soporte para fotos de productos.
- Aprendizajes: (1) el asistente por reglas necesita una regla explícita para preguntas de salud/riesgos antes que las de recomendación; (2) mostrar menos texto: resumen arriba y detalle desplegable; (3) preparar desde el inicio un lugar para las fotos reales (carpeta + script) en vez de depender de emojis; (4) lo que el usuario descarta (factura, impuestos, carrusel) se registra en una lista de «Versión 2», no se pierde.
- v1.7 (imágenes): sin fotos reales, el agente generó ilustraciones de ejemplo rotuladas como tales (envases con la marca) con un script reproducible; las fotos reales se sustituyen por nombre de archivo. Aprendizaje: dejar la carpeta y el script de imágenes desde el primer incremento evita que el catálogo dependa de emojis.

## v1.8 (2026-12-14)
- Prueba en iPhone real (Safari): (1) imágenes de producto distintas entre pantallas, (2) barra flotante sobre la caja del asistente, (3) zoom y desplazamiento al escribir con el teclado.
- Aprendizajes: una sola fuente para las imágenes (un componente `ProductImage` usado en TODAS las pantallas); reservar espacio bajo la barra con margen positivo y medirlo en una prueba; en iPhone los campos de texto deben tener ≥16 px, la barra se oculta con el teclado abierto y la altura de la app sigue a `visualViewport`. Chromium no reproduce el teclado de iPhone: el usuario debe confirmarlo en su teléfono.

## v1.9 (2026-12-14)
- Nuevo requisito del usuario: presentar la app en Expo Go (iPhone) sin costo, manteniendo la PWA como respaldo. Se agregó a la Etapa 6 (distribución) una ruta opcional «Expo Go + EAS Update»: revisar compatibilidad (SDK y librerías), publicar con un flujo manual de GitHub que guarda el token SOLO como secreto de GitHub, y un revisor que falla si el paquete publicado lleva llaves secretas.
- Aprendizajes: (1) una app Expo que solo usa módulos incluidos en Expo Go no necesita build nativo; (2) en el celular Supabase necesita `react-native-url-polyfill`; (3) cada comportamiento solo-web (zonas seguras CSS, `visualViewport`) debe tener su equivalente nativo (teclado con `Keyboard`); (4) publicar con tokens: nunca en el chat, usar secretos de GitHub y revisar el paquete antes de subirlo.


## v2.0 (2026-12-14)
Motivo general: el skill debe servir a cualquier persona, también a quien no sabe nada de tecnología, y no debe dar nada por hecho.
- NO SUPONER información: el agente solo usa datos que la persona respondió. Respuestas vagas ("tengo un negocio de peluches y quiero vender", "no sé", "lo que sea") se resuelven con preguntas de seguimiento (máx. 3 por mensaje) o proponiendo opciones; lo no confirmado queda "Pendiente de confirmar". Nuevos: `references/no-suponer.md`, `assets/ficha-proyecto-plantilla.md`, `scripts/pendientes.sh` (bloquea el avance si hay pendientes).
- NO SUPONER herramientas: la Etapa 0 pregunta dónde guardar el proyecto y cómo versionarlo (GitHub, otra herramienta o carpeta + zip). `init-project.sh` ya no ejecuta `git init` salvo con `--git`; nunca se usa `git remote` antes de preguntar. Nuevo `scripts/respaldo-zip.sh`. Hosting, base de datos y tipo de distribución (PWA, Expo Go, APK, tiendas) se preguntan con opciones y costos: `references/opciones-y-costos.md`.
- Lenguaje simple: los mensajes dicen solo ✅ qué logré, 🙋 qué necesito, ➡️ siguiente paso; el detalle técnico va a la bitácora. Nuevo `references/comunicacion-simple.md`.
- Verificación: `validate-skill.py` ahora comprueba la rúbrica completa (YAML, 7 etapas, reglas clave, referencias, scripts, CHANGELOG con v2, lecciones, enlaces rotos). Nuevo `scripts/probar-skill.sh` que prueba el comportamiento de los scripts.
- Prueba de la skill: conversación simulada con una persona de respuestas vagas en `references/ejemplo-conversacion-vaga.md` (simulación escrita por el agente siguiendo el skill, no una ejecución con una persona real).
- Nueva guía `references/expo-go-eas-update.md` (Expo Go + EAS Update sin costo) y lecciones 25–29 (pruebas con compañeros, no suponer, lenguaje simple, un paso a la vez y nunca pedir contraseñas en el chat).
- Plantillas y referencias existentes ajustadas para no asumir GitHub ni Supabase.

## v2.1 (2026-12-15)
Motivo: la prueba de portabilidad con dos compañeras mostró dos fallas: el agente repetía preguntas ya respondidas y las soltaba en varios mensajes, y aceptaba «ya lo tengo definido» sin datos concretos.
- Una sola tanda de preguntas: antes de preguntar se revisa lo ya dicho (chat y ficha) y se pregunta solo lo que falta, todo junto en un único mensaje agrupado por tema. Se reemplaza la regla «máximo 3 preguntas por mensaje», que alargaba la conversación. Nunca se repite una pregunta respondida; si hay que confirmar, se cita lo dicho.
- «Ya lo tengo definido»: si no da el dato concreto, UNA pregunta de validación por aspecto clave (precio, público, qué vende), todas juntas y sin alargar; si no responde, queda «pendiente de confirmar».
- Actualizados SKILL.md, `references/no-suponer.md`, `entrevista-descubrimiento.md`, `comunicacion-simple.md` y el ejemplo (con anexo v2.1, simulación escrita por el agente). Lecciones 30 y 31. El validador comprueba ambas reglas (30 comprobaciones).
