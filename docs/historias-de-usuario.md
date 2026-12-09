# Historias de usuario — SUPPLEFIT (prototipo)
Alcance: PROTOTIPO para probar y ajustar poco a poco. Datos ficticios. IA siempre rotulada "Generado por IA".

| ID | Prioridad | Historia | Criterios de aceptación (Dado / Cuando / Entonces) |
|----|-----------|----------|----------------------------------------------------|
| HU-01 | Must | Como cliente quiero ver el catálogo por categorías (proteínas, creatinas, pre-entrenos) para encontrar rápido lo que busco. | Dado que abro la app, cuando entro al catálogo, entonces veo productos con foto, nombre y precio. Dado que elijo una categoría, entonces solo veo sus productos. |
| HU-02 | Must | Como cliente quiero ver el detalle de un producto (descripción, precio normal y por mayor) para decidir mi compra. | Dado que toco un producto, cuando se abre el detalle, entonces veo descripción, precio unitario y precio por mayor con su cantidad mínima. |
| HU-03 | Must | Como cliente quiero agregar productos al carrito y hacer el pedido para comprar sin escribir por WhatsApp. | Dado que agregué productos, cuando confirmo el pedido, entonces se crea con total y costo de envío y recibo un número de pedido. |
| HU-04 | Must | Como cliente quiero subir el comprobante de mi transferencia para que mi pago sea verificado. | Dado que tengo un pedido pendiente, cuando adjunto el comprobante, entonces el estado cambia a "Pago por verificar". |
| HU-05 | Must | Como cliente quiero ver el estado de mi pedido y mi código de guía para no tener que preguntar por dónde va. | Dado que tengo un pedido, cuando abro "Mis pedidos", entonces veo su estado (recibido, pagado, enviado, entregado) y la guía si existe. |
| HU-06 | Must | Como cliente quiero registrarme e iniciar sesión para ver mi historial de pedidos. | Dado que me registro con correo, cuando inicio sesión, entonces veo solo mis pedidos y no los de otros. |
| HU-07 | Must | Como cliente quiero un bot que responda precio, opciones y envío al instante para no esperar al dueño. | Dado que pregunto "¿cuánto cuesta la proteína X?", cuando envío la consulta, entonces el bot responde con el precio del catálogo en menos de 5 segundos. Dado que pregunto algo que no sabe, entonces ofrece contactar al dueño por WhatsApp. |
| HU-08 | Must | Como cliente quiero que el bot me recomiende productos según mi objetivo, peso y frecuencia de ejercicio para elegir bien. | Dado que respondo el cuestionario corto, cuando termino, entonces recibo 2 a 4 productos reales del catálogo con el aviso "Generado por IA" y sin dosis médicas. Dado que superé el límite diario, entonces veo un mensaje claro y no se llama a la IA. |
| HU-09 | Must | Como dueño quiero un panel con todos los pedidos y sus estados para no perder ninguno. | Dado que entro como administrador, cuando abro el panel, entonces veo todos los pedidos ordenados del más nuevo al más antiguo y puedo filtrar por estado. |
| HU-10 | Must | Como dueño quiero cambiar el estado de un pedido y poner el código de guía para que el cliente lo vea. | Dado un pedido pagado, cuando cambio su estado a "Enviado" e ingreso la guía, entonces el cliente ve ese estado y guía. |
| HU-11 | Should | Como dueño quiero marcar un pago como verificado revisando el comprobante para confirmar la venta. | Dado un pedido en "Pago por verificar", cuando abro el comprobante y lo apruebo, entonces pasa a "Pagado". |
| HU-12 | Should | Como cliente quiero ver un botón de contacto por WhatsApp para hablar con el dueño si lo necesito. | Dado cualquier pantalla de ayuda, cuando toco el botón, entonces se abre WhatsApp con el mensaje inicial. |
| HU-13 | Should | Como cliente quiero ver mensajes claros cuando no hay productos, pedidos o hay un error para no quedar perdido. | Dado que no tengo pedidos, cuando abro "Mis pedidos", entonces veo "Aún no tienes pedidos". Dado que falla la conexión, entonces veo un mensaje de error con botón reintentar. |
| HU-14 | Could | Como cliente quiero acumular puntos por mis compras para obtener recompensas. | Dado un pedido entregado, cuando se completa, entonces se suman puntos visibles en mi perfil. (Versión 2) |
| HU-15 | Could | Como cliente quiero dejar una reseña de un producto para ayudar a otros. | Dado un pedido entregado, cuando califico, entonces la reseña aparece en el producto. (Versión 2) |
| HU-16 | Could | Como dueño quiero alertas cuando un pedido lleva muchos días sin avanzar para actuar a tiempo. | Dado un pedido sin cambios por 2 días, cuando abro el panel, entonces aparece marcado con alerta. (Versión 2) |

## MVP (prototipo)
Must: HU-01 a HU-10. Incluye la función inteligente (HU-07 y HU-08). Should y Could quedan para después según cómo vaya la prueba.
