# Pruebas y seguridad — SUPPLEFIT (prototipo)
Fecha: 2026-12-12. Resultados reales de las ejecuciones hechas durante la construcción. Nada aquí está inventado: lo que falló se reporta.

## 1. Pruebas automatizadas de la app (34 pruebas, 6 archivos)
Comando: `cd app && npm test` (Vitest). Resultado: **5 archivos, 30 pruebas, todas pasan.**
| Archivo | Qué comprueba |
|---|---|
| `tests/pricing.test.ts` | precio por mayor, total de línea, límite de cantidad 1–99, envío $5 (Servientrega) / $7 (local), carrito vacío |
| `tests/tracking.test.ts` | avance automático por etapas, hora de cada paso, guía, entrega, pedidos pendientes/rechazados no avanzan, repartidor local sin guía; ruta y camión del mapa |
| `tests/orders.test.ts` | grupos En curso/Entregados/Rechazados, conteos y orden, pedidos viejos guardados, conversión de filas de la nube, teléfono de contacto real vs. de ejemplo |
| `tests/delay-shipping.test.ts` | días hábiles (salta fines de semana), entrega estimada, cuándo se puede reportar demora, veredicto "el cliente tuvo razón" |
| `tests/assistant.test.ts` | normalización de texto, respuesta de envíos, recomendaciones, estado del pedido, derivación a la tienda y temas de salud |

## 2. Reglas de seguridad de la base de datos (RLS) — 63 comprobaciones
Comando: `PGHOST=… PGPORT=… PGUSER=… bash supabase/tests/run-rls-tests.sh` (PostgreSQL 16 local que simula los roles `anon`/`authenticated` y `auth.uid()` de Supabase; nunca se prueba contra la base real). Resultado: **todas pasan.**
- Un cliente solo ve sus propios pedidos, preguntas y perfil; otro cliente no ve nada ajeno; sin sesión no se ve nada.
- Solo el dueño ve todo. El catálogo es de lectura pública y nadie lo modifica desde la app (ni el dueño).
- Un cliente no puede volverse dueño, ni insertar pedidos directo (total $0), ni cambiar totales, ni borrar.
- Precios, envío y total los calcula la base de datos; cantidades 0 o 100, productos inexistentes o repetidos y envíos inventados se rechazan.
- Verificar un pago, reenviar comprobante, reportar demora: solo sobre un pedido propio. Responder demora, avisar al cliente y atender preguntas: solo el dueño.
- **Prueba de mutación** (rompí una regla a propósito y confirmé que alguna prueba falla): pedidos visibles para todos → falla "Beto NO ve los pedidos de Ana"; columna `rol` editable → falla "un cliente NO puede volverse dueño"; verificar pago ajeno → falla "Beto NO puede verificar el pago de Ana". Con las reglas restauradas, todo vuelve a pasar.
- Limitación conocida: la base no calcula la fecha estimada en días hábiles; el botón "Reportar demora" real lo limita la app, y el veredicto para el dueño se calcula con las fechas. Un reporte "simulado" solo existe en la demo.

## 3. Pruebas en navegador (Playwright, Supabase falso en memoria)
Archivo: `app/tests/e2e/nube.e2e.js` (usa `fake-supabase.js`). Resultado de la última ejecución: **19 comprobaciones, todas OK**, sin errores de página. Entre ellas:
- **Demo aislada:** en "Probar como cliente/dueño" (hacer pedido, preguntar al asistente, cambiar de vista) hubo **0 llamadas** a pedidos, productos, preguntas o funciones de la nube.
- Cliente real: pedido creado con total calculado por el servidor ($49), pago verificado, pregunta sin respuesta guardada con el teléfono de su perfil, pago rechazado con aviso automático, validación del teléfono en el perfil.
- Otro cliente no ve los pedidos de Ana. El dueño real ve los pedidos de la nube, no ve el botón de datos de ejemplo, ve el teléfono real del cliente, marca preguntas como atendidas y avisa por WhatsApp.
- Pruebas manuales anteriores: catálogo, carrito, flujo de rechazo y reintento, filtros de pedidos, seguimiento automático con reloj acelerado, vista del dueño.

## 4. Secretos y datos personales
- `bash skill/scripts/scan-secrets.sh` antes de cada commit: **sin secretos evidentes** en la última ejecución.
- En el código de la app solo está el URL del proyecto y la clave **publishable** (pública por diseño, protegida por RLS). No hay clave secreta, de administrador ni contraseña de la base de datos en el repositorio.
- Datos personales (correo, nombre, teléfono): solo en Supabase, visibles para su dueño y el dueño de la tienda. En modo demo todo es ficticio y local, y "Salir de la demo" lo borra.

## 5. Pendientes y riesgos honestos
- No se pudo probar contra el Supabase real desde este entorno (red bloqueada): la primera prueba real la hace la persona que crea las cuentas (pasos en `docs/supabase-nube.md`).
- La verificación de pagos, las guías y el mapa son simulados (regla del proyecto: gasto $0). El avance por etapas se calcula con la hora del pago verificado (no hay un proceso automático en el servidor).
- La clave publishable aparece en el código público; si se sospecha abuso se puede rotar en Supabase sin tocar los datos.
- Los datos de los productos son de ejemplo y deben reemplazarse con los de las etiquetas reales.

## 6. Incremento 7 (respuestas, error de «Marcar como atendida», barra siempre visible)
- Vitest: +4 pruebas (validación de la respuesta y lectura desde la nube) → 34 en total.
- RLS (PostgreSQL local): +11 comprobaciones → 63. Un cliente no puede responder ni escribir la columna `answer`; el cliente solo ve la respuesta a SU pregunta; el dueño responde una sola vez.
- Navegador (Playwright, Supabase falso): 31 comprobaciones OK. Incluye: el error del servidor ahora se ve en pantalla, respuesta vacía rechazada, el cliente ve la respuesta, otro cliente no, y la barra de abajo en detalle de producto, pedido y perfil (cliente, dueño y demo).
- Límite honesto: el servidor falso no es el Supabase real; la causa exacta del fallo reportado en el Supabase real no se pudo reproducir aquí (ver bitácora #47).

## 7. Diseño para iPhone/Android (márgenes y barra flotante)
- Vitest: +3 pruebas (medidas, `viewport-fit=cover` + barra de estado translúcida en el HTML publicado, barra con desenfoque y forma de píldora) → 37.
- Navegador (iPhone 390×844 emulado): la barra flota separada de los bordes, tiene `backdrop-filter: blur`, y el último producto no queda tapado → 35 comprobaciones e2e en total.
- Límite honesto: aquí no hay un iPhone real; las zonas seguras (`env(safe-area-inset-*)`) valen 0 en el navegador de pruebas. Lo verifica la persona usuaria en su iPhone.

## 8. Hallazgos de prueba con usuarios (compañero, 2026-12-13)
- Vitest: +2 (envío vs precios, «no sé» registrado) → 39. Navegador: 45 comprobaciones (envío solo en el pago, respuestas del asistente, textos sin cortarse en escritorio 1280 px).
- Límite honesto: no hay Safari de escritorio aquí; el corte de textos solo se pudo comprobar en Chromium. Debe confirmarlo el compañero.

## 9. Pruebas con 9 compañeros (SUS 93.6) y correcciones H5–H7
- Vitest: 44 (nuevas: riesgos de salud sin recomendar producto, productos nuevos reconocidos, catálogo de 10 productos y SQL coherente). Navegador: 53 comprobaciones. RLS: catálogo público de 10 productos, todas las pruebas pasan.
- `supabase/productos-extra.sql` probado en PostgreSQL local: sobre una base con los 5 productos originales y repetido dos veces deja 10 productos sin duplicar.
- Límite: el servidor falso de las pruebas de navegador sigue con 5 productos (las pruebas de catálogo usan el modo demo); Safari/Mac y las fotos reales sin verificar.

## 10. Hallazgos en iPhone (imagen única, caja del asistente, teclado)
- Vitest: 47. Navegador: 63 comprobaciones (misma imagen en catálogo, carrito, pedido y asistente; caja y botón sobre la barra; letra ≥16 px; barra oculta con el campo enfocado; sin desplazamiento lateral).
- Límite: Chromium no muestra el teclado real de iPhone; el usuario lo confirma en su teléfono.

## 11. Expo Go / EAS Update
- Vitest: 51 (nuevas: librerías compatibles con Expo Go, configuración de publicación, revisor de secretos).
- Paquete para iPhone: `expo export --platform ios` OK. Revisor de publicación: OK con la app real y FALLA correctamente con una clave secreta falsa (prueba de mutación). PWA: 63 comprobaciones de navegador siguen en OK.
- Sin verificar: abrir en un iPhone real con Expo Go y ejecutar el flujo de GitHub (requiere cuenta y token del usuario).

