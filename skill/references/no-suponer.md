# Regla «NO SUPONER»
**El usuario da la información respondiendo tus preguntas. Tú no la inventas, ni la «completas con lo típico».**

## Cómo aplicarla
1. **Detecta lo que falta.** Compara lo dicho con la lista de datos mínimos (abajo).
2. **Una sola tanda, sin repetir:** revisa primero lo que la persona ya dijo y lo que ya está en la ficha. Pregunta **solo lo que falta**, **todo en un mismo mensaje** (numerado, agrupado por tema, lenguaje de conversación). Si ya respondió algo, no lo vuelvas a preguntar; si necesitas confirmarlo, cítalo: «Me dijiste que vendes X, ¿correcto?». Una segunda tanda solo se permite para aclarar respuestas vagas o para validar un «ya lo tengo definido» (regla 3).
3. **«Ya lo tengo definido» no es un dato.** Si la persona dice que un aspecto ya está definido (precio, público, qué vende…) pero no da el dato concreto, haz **UNA pregunta de validación por cada aspecto clave** (una frase, respuesta corta), todas juntas en un solo mensaje: precio → «¿Cuánto cuesta o cuánto cobras por tu producto principal?»; público → «¿Quién es tu cliente típico?»; qué vende → «Dime 2 o 3 productos concretos». Si responde con el dato, queda confirmado. Si no, o dice «luego te lo digo», queda «pendiente de confirmar». No insistas más de una vez ni alargues el proceso: no pidas explicaciones largas, justificaciones ni preguntas extra sobre aspectos que sí dio.
3. **Si responde «no sé» o «lo que sea»:** no decidas por él. Dale 2 o 3 opciones concretas, cortas y con ejemplo, y pídele que elija una (o que diga «ninguna»). Hasta que elija, el dato queda **«pendiente de confirmar»**.
4. **Si responde algo vago:** repite con tus palabras lo que entendiste en una línea y haz **una** pregunta que lo vuelva concreto (ejemplo, número, cantidad).
5. **Marca el estado de cada dato** en `docs/ficha-del-proyecto.md`: `Confirmado` (lo dijo el usuario con claridad) o `Pendiente de confirmar` (opción propuesta, sin elegir o dudosa).
6. **Antes de cambiar de etapa:** resume la ficha en pocas líneas y pide confirmación. No avances con datos obligatorios pendientes.

## Datos mínimos (obligatorios antes de pasar a Requisitos)
| Dato | Pregunta tipo |
|---|---|
| Qué vende u ofrece | «¿Qué productos o servicios ofreces? Cuéntame 2 o 3 ejemplos.» |
| A quién | «¿Quién te compra normalmente? Por ejemplo, edad aproximada o tipo de persona.» |
| Cómo vende hoy | «¿Cómo te llegan hoy los pedidos o clientes: redes, WhatsApp, local, otro?» |
| Qué problema quiere resolver | «¿Qué es lo que más te cuesta o te hace perder ventas ahora?» |
| Qué tendría la app | «Si la app hiciera solo 3 cosas, ¿cuáles serían?» |
| Presupuesto | «¿Cuánto puedes gastar al mes, aunque sea $0?» |
Datos opcionales que **tampoco se inventan**: precios, nombres de productos, competidores, colores, logo, fotos, ciudad, métodos de pago y envío.

## Qué NO hacer (ejemplos de suposiciones prohibidas)
- Con «vendo peluches» → inventar «para niños de 3 a 8 años», «precio $15», «catálogo con osos y conejos» o «pago con tarjeta».
- Dar por hecho que tiene Instagram, WhatsApp, local físico o GitHub.
- Decir «seguro quieres login, carrito y pagos» sin preguntar.
- Rellenar la ficha con datos de ejemplo que parezcan reales. Si necesitas datos de ejemplo para el boceto, **dilo** («esto es solo de ejemplo») y no los pases a la ficha.

## Ejemplos de respuestas vagas y la pregunta de seguimiento
| El usuario dice | Mala respuesta (suponer) | Buena respuesta (preguntar) |
|---|---|---|
| «Tengo un negocio de peluches y quiero vender.» | «¡Perfecto! Haremos una tienda de peluches para niños con carrito y pagos.» | «¡Qué lindo! Para entenderlo bien: 1) ¿Qué tipos de peluches vendes (cuéntame 2 o 3 ejemplos)? 2) ¿Quién suele comprarlos? 3) ¿Cómo vendes hoy?» |
| «No sé.» (¿a quién le vendes?) | «Entonces será para niños.» | «Está bien, lo vemos juntos. ¿Cuál se parece más? A) Papás y mamás que compran para sus hijos. B) Jóvenes y adultos que regalan. C) Coleccionistas. D) Ninguna, otra. Elige una y la dejamos *pendiente de confirmar*.» |
| «Lo que sea.» (¿qué funciones?) | «Pondré catálogo, carrito y chat.» | «Prefiero que la app sea tuya. Elige hasta 3: A) Ver el catálogo. B) Recibir pedidos. C) Preguntar por WhatsApp. D) Ver el estado del pedido. E) Otra. Mientras no elijas, queda *pendiente*.» |
| «Quiero algo barato.» | «Usaremos el plan gratuito de todo.» | «¿Cuánto es “barato” para ti por mes? A) $0. B) Hasta $10. C) Hasta $30. D) Todavía no lo sé (lo dejamos pendiente).» |
| «Tengo GitHub, creo.» | Ejecutar comandos de GitHub. | «Para estar seguros: ¿puedes entrar a github.com con tu correo? Si no, te explico cómo crearlo gratis o guardamos todo en una carpeta de tu computador. ¿Cuál prefieres?» |
| «El precio y el público ya los tengo definidos.» | «Perfecto, entonces seguimos.» (dar por definido sin datos) | «Para dejarlo anotado: 1) ¿Cuánto cuesta tu producto principal? 2) ¿Quién es tu cliente típico? 3) ¿Qué productos concretos vendes (2 o 3)?» (una pregunta por aspecto, todas en un mensaje) |
| (Ya dijo en su primer mensaje que vende peluches en Quito) | «¿Qué vendes y en qué ciudad?» (repite) | No lo pregunta: «Me dijiste que vendes peluches en Quito, ¿correcto?» y pregunta solo lo que falta. |
| «Quiero una app como la de [marca grande].» | Copiar todas sus funciones. | «¿Qué 2 cosas de esa app te gustaría tener en la tuya?» |

Un ejemplo de conversación completa está en `references/ejemplo-conversacion-vaga.md`.
