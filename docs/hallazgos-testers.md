# Respuestas de testers (registro)

Datos anónimos: cada persona es "Tester N". PWA probada desde el navegador. Escala SUS del 1 al 5.
Fórmula SUS: ítems impares (resp − 1), pares (5 − resp); suma × 2.5. Más de 68 = sobre el promedio.
Nota: el Tester 4 respondió en escala 1–10 (10,1,10,1,…) y confirmó/corrigió a 5,1,5,1,… .

## Puntajes SUS

| Tester | Dispositivo | Respuestas (ítems 1–10) | SUS |
|---|---|---|---|
| 1 | Mac · Safari | 4,1,5,1,4,1,5,1,2,1 | 87.5 |
| 2 | Navegador | 5,1,5,1,5,1,5,1,5,1 | 100 |
| 3 | Navegador | 3,1,4,1,3,1,4,1,4,1 | 82.5 |
| 4 | iPhone | 5,1,5,1,5,1,5,1,5,1 | 100 |
| 5 | Android | 5,1,5,1,5,1,5,1,5,1 | 100 |
| 6 | iPhone · Brave | 4,1,4,1,4,1,5,1,5,1 | 92.5 |
| 7 | Android · Brave | 5,2,4,1,4,1,5,2,5,2 | 87.5 |
| 8 | iPhone · Safari | 4,1,5,1,5,1,5,1,5,1 | 97.5 |
| 9 | Navegador | 3,1,5,1,5,1,5,1,5,1 | 95 |
| **Promedio (n = 9)** | | | **93.6** |

Limitaciones: la muestra son compañeros de curso (n = 9) y varias respuestas son idénticas (5,1,5,1,…), lo que puede indicar sesgo de cortesía.

## Hallazgos

| # | Testers | Descripción | Gravedad (1–4) | Corrección | Versión |
|---|---|---|---|---|---|
| H1 | 1 | El método de envío se pide en el detalle del producto y otra vez en el pago; debe elegirse una sola vez, al final | 3 | Corregido (envío solo en el pago) | v1.7 |
| H2 | 1 | El asistente respondió con precios de productos a "cuánto cuesta enviar a Pichincha"; debe responder con envíos o decir que no sabe y contactar a la tienda | 3 | Corregido (respuesta de envíos y «no sé» registrado) | v1.7 |
| H3 | 1 | Sugerencia: sin emojis y con carrusel de promociones | 1 | Versión 2 (ver docs/version-2.md) | — |
| H4 | 1 | Etiquetas de la barra de abajo y contador de mensajes cortados en escritorio | 2 | Corregido en Chromium; falta confirmar en Safari/Mac | v1.7 |
| H5 | 3 | Ante "¿cuáles son los riesgos de consumir mucho preentreno?" el asistente sugirió un producto en vez de advertir sobre riesgos o recomendar consultar a un profesional de salud | 3 | Corregido (advertencia y consultar al médico, sin producto) | v1.7 |
| H6 | 3, 8, 9 | Demasiado texto junto en la información de productos y faltan imágenes de los productos | 2 | Corregido (tarjetas cortas, secciones desplegables, más espacio); fotos: faltan imágenes | v1.7 |
| H7 | 4, 5 | Piden más productos en el catálogo | 1 | Corregido (10 productos de ejemplo; requiere SQL nuevo) | v1.7 |
| H8 | 5 | Falta factura o correo de confirmación de compra y cálculo de impuestos | 2 | Versión 2 (ver docs/version-2.md) | — |
| H9 | 6, 7 | Mejorar la fluidez de la navegación y algunos detalles visuales (comentario general) | 1 | Cubierto por H4 y H6 | v1.7 |

## Lo que gustó
- Concepto de la app y de un asistente que recomienda según el objetivo (Tester 2).
- Seguimiento del pedido con el mapa (Testers 1, 6, 7).
- Orden visual, claridad del menú y funciones según el rol del usuario (Testers 6, 7).
- Flujo intuitivo, rápido y fácil de usar; "completé la compra sin problemas" (Testers 3, 4, 5, 8, 9).
- Diseño y colores (Tester 9).
