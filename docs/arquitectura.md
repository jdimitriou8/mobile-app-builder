# Arquitectura y diseño — SUPPLEFIT (prototipo)
Estado: confirmado por el usuario el 2026-12-10 (boceto aprobado, stack Expo + Supabase, el dueño entra con su propia cuenta con rol dueño). Boceto clicable: `docs/prototipo/index.html`.
Alcance: PROTOTIPO para probar poco a poco. Los servicios externos (verificación bancaria, Servientrega, mapa satelital real, WhatsApp, IA de pago) se **simulan** con datos de ejemplo; las versiones reales pasan a la Versión 2.

## 1. Principio de diseño: todo automático, el dueño solo supervisa
El dueño no cambia estados ni escribe guías. Cada pedido avanza solo por eventos; el dueño ve el flujo, el mapa y solo las excepciones.

```
Cliente hace pedido ─► Recibido ─► Pago verificado (auto) ─► Preparando ─► Enviado (guía auto) ─► En camino ─► Entregado ─► pide reseña
                          │
                          └─ monto no coincide ─► Pago rechazado ─► avisa al cliente + aparece en "Atención" del dueño
```

## 2. Mapa de pantallas y navegación
Estilo: rojo apagado `#a8403c`, blanco hueso `#f4efe6`, negro `#171414`; tipografías Sora y Plus Jakarta Sans; botones ≥44 px con relieve y animación al seleccionar.

**Cliente** (barra inferior con 4 pestañas)
| Pantalla | Qué hace | Historias |
|---|---|---|
| Catálogo (+ detalle) | Categorías, descripción corta de para quién es, precio y precio por mayor | HU-01, HU-02 |
| Carrito y pago | Resumen, envío, subida de comprobante, confirmar | HU-03, HU-04 |
| Pedidos (+ detalle con mapa) | Lista con avance, línea de tiempo, guía y mapa satelital de la ruta | HU-05, HU-13 |
| Asistente | Chat libre: precios, envío, estado del pedido y recomendaciones con "Generado por IA" | HU-07, HU-08 |
| Registro / Inicio de sesión | Correo y contraseña; pantalla previa a las pestañas | HU-06 |

**Dueño** (barra inferior con 4 pestañas)
| Pantalla | Qué hace | Historias |
|---|---|---|
| Flujo | KPIs, embudo por estado, eventos automáticos recientes | HU-09, HU-16 |
| Mapa | Todos los pedidos en mapa satelital por color de estado | HU-09 |
| Atención | Solo excepciones: pagos rechazados, preguntas que el bot no supo, mensajes sin responder por más de 30 min | HU-11, HU-16 |
| Pedidos (seguimiento) | Solo lectura: avance de cada pedido | HU-09, HU-10 |

Navegación: Expo Router con grupos `(auth)`, `(cliente)` y `(dueno)`; el rol decide qué grupo se muestra.

## 3. Modelo de datos (Supabase / PostgreSQL)
Datos personales marcados con 🔒. RLS activado en todas las tablas.

| Tabla | Campos principales | Relaciones |
|---|---|---|
| `profiles` 🔒 | id (= auth.users.id), nombre, telefono, direccion, rol (`cliente`/`dueno`), creado_en | 1:1 con usuario de Auth |
| `products` | id, nombre, categoria, descripcion_corta, descripcion, precio, precio_mayor, cantidad_mayor, objetivo (masa/definir/energia/volumen), imagen_url, activo | |
| `orders` | id, user_id, total, costo_envio, estado, estado_pago, guia, destino_lat, destino_lng, creado_en, actualizado_en | N:1 `profiles` |
| `order_items` | id, order_id, product_id, cantidad, precio_unitario | N:1 `orders`, N:1 `products` |
| `payments` | id, order_id, comprobante_url 🔒, monto_declarado, monto_detectado, resultado (`verificado`/`rechazado`), motivo | N:1 `orders` |
| `order_events` | id, order_id, tipo, detalle, creado_en | N:1 `orders`; alimenta la línea de tiempo y el feed del dueño |
| `tracking_points` | id, order_id, lat, lng, creado_en | N:1 `orders`; posición para el mapa |
| `chat_messages` 🔒 | id, user_id, rol (`cliente`/`bot`), texto, generado_por_ia, resuelto, creado_en | N:1 `profiles`; mensajes sin respuesta alimentan "Atención" |
| `ai_usage` | user_id, dia, usos | límite diario por usuario |

Estados de `orders.estado`: `recibido`, `pago_verificado`, `preparando`, `enviado`, `en_camino`, `entregado`; `estado_pago`: `pendiente`, `verificado`, `rechazado`.

**Reglas RLS:** el cliente solo ve y crea sus filas (`user_id = auth.uid()`); `products` es lectura pública; solo el rol `dueno` lee todos los pedidos y la tabla `chat_messages`; el estado de `orders`, `payments.resultado` y `tracking_points` solo se escriben desde funciones del servidor (nunca desde la app), de modo que ni el cliente ni el dueño modifican el flujo a mano.

## 4. Stack y servicios
Stack por defecto: **Expo (React Native + expo-router) + Supabase**, exportado como PWA.

| Necesidad | Servicio | Costo | En el prototipo |
|---|---|---|---|
| App móvil / web | Expo + PWA | $0 | Real |
| Autenticación, base de datos, almacenamiento de comprobantes | Supabase (capa gratuita) | $0 | Real |
| Lógica automática (cambio de estado, verificación de pago, límites) | Supabase Edge Functions + triggers de la base | $0 | Real |
| Bot de consultas | Reglas sobre el catálogo y los pedidos, en Edge Function | $0 | Real, con reglas |
| Recomendaciones del bot | Modelo de IA llamado **solo** desde Edge Function, `max_tokens` bajo, límite diario, aviso "Generado por IA" | Gratuito o simulado | **Simulado** con reglas |
| Verificación automática del pago | Lectura del comprobante contra el monto del pedido | A definir | **Simulada** (resultado de ejemplo) |
| Guías y estado de envío | Integración con Servientrega / repartidor local | A definir | **Simulada** (la guía se genera sola) |
| Mapa satelital | Leaflet con imágenes satelitales abiertas | $0 | **Simulado** (dibujo satelital) |
| Hosting PWA | Hosting estático gratuito | $0 | Pendiente (Etapa 6) |

Si el prototipo pasa a producto real, la verificación de pagos y las guías automáticas necesitan acuerdos o APIs de terceros (banco, Servientrega); eso se decide en la Versión 2.

## 5. Dónde vive cada clave
- App (público, sin riesgo): URL de Supabase y clave `anon`, protegidas por RLS.
- Solo servidor (Edge Functions, secretos de Supabase): la clave de administrador de Supabase, la clave de la API de IA, claves de Servientrega o del banco.
- Nunca en el código ni en el repositorio. Se ejecuta `scripts/scan-secrets.sh` antes de cada commit.

## 6. Estados de pantalla
Cargando, vacío ("Aún no tienes pedidos"), error con "Reintentar" y sin conexión, en todas las listas. Textos en español y contraste legible.

## 7. Seguridad y transparencia de IA
- Datos de prueba ficticios. Comprobantes en un bucket privado accesible solo por su dueño y el rol `dueno`.
- Todo texto generado por IA muestra "✨ Generado por IA", sin dosis ni consejos médicos.
- Límite de 5 recomendaciones por usuario y día.

## 8. Decisiones (resueltas el 2026-12-10)
1. Stack Expo + Supabase: confirmado.
2. El dueño usa la misma app con su propia cuenta (rol `dueno`): confirmado.
3. Los nombres de los estados y sus textos quedan como en el boceto aprobado.

## 9. Actualización (2026-12-12): datos en la nube (Incremento 6)
- Con **cuenta real** los datos viven en Supabase (`products`, `orders`, `questions`, además de `profiles`); con **"Probar como cliente/dueño"** todo sigue local y ficticio (la demo nunca llama a la base de datos).
- **Diferencias con el diseño inicial:** los productos del pedido se guardan como una copia en `orders.items` (jsonb) en vez de una tabla `order_items`, para conservar el precio del día; `events` se calcula en la app a partir de `created_at`, `verified_at` y `rejected_at` (las etapas de envío avanzan con la hora del pago verificado); avisos y reporte de demora son columnas jsonb del pedido.
- **Escritura solo por funciones** (`crear_pedido`, `resolver_pago`, `reenviar_comprobante`, `reportar_demora`, `responder_demora`, `avisar_cliente`, `crear_pregunta`, `atender_pregunta`): revisan quién llama y calculan precios, envío y total en el servidor. Las tablas solo tienen permiso de lectura (RLS: lo propio, o todo si es dueño).
- La verificación de pago es **simulada** (`resolver_pago` la llama la app del cliente sobre su propio pedido); con pagos reales la haría un servidor.
- Los datos se actualizan por consulta periódica (cada ~8 s), sin configurar Realtime.
- Pruebas de estas reglas: `supabase/tests/` y `docs/pruebas.md`.

