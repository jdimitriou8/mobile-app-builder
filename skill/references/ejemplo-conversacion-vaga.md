# Ejemplo de conversación con una persona que da respuestas vagas (evidencia de la regla «no suponer»)
**Qué es:** simulación escrita por el agente siguiendo el `SKILL.md` v2, con una persona ficticia, **Marta**, que no sabe de tecnología. No es una conversación real con una persona ni una ejecución automática: sirve para mostrar cómo debe comportarse la skill y como guion de revisión. Los datos son inventados para el ejemplo.

**Formato de la skill en cada turno:** ✅ lo que logró · 🙋 lo que necesita · ➡️ siguiente paso. Todas las preguntas que faltan van juntas en una sola tanda, sin repetir las ya respondidas.

---
**Marta:** Hola, tengo un negocio de peluches y quiero vender.

**Skill:** ¡Qué lindo proyecto! Para armarlo bien necesito que tú me cuentes los datos; yo no voy a inventar nada.
🙋 Necesito de ti (responde lo que puedas):
1. ¿Qué peluches vendes? Cuéntame 2 o 3 ejemplos.
2. ¿Quién suele comprarlos?
3. ¿Cómo vendes hoy (redes sociales, WhatsApp, un local u otra forma)?

**Marta:** Pues peluches, de todo un poco. No sé quién compra, la gente.

**Skill:** Gracias. Entendí: vendes peluches variados y todavía no tienes claro quién compra. Eso está bien, lo dejamos anotado.
🙋 Necesito de ti:
1. Piensa en tu última venta: ¿qué peluche fue y quién lo compró (por ejemplo «una mamá para su hija» o «un joven para regalar»)?
2. ¿Cómo vendes hoy: redes, WhatsApp, local u otra forma?
*(Si no recuerdas la última venta, dímelo y te doy opciones para elegir.)*

**Marta:** No me acuerdo. Vendo por Instagram creo.

**Skill:** Sin problema. Te propongo opciones para el cliente; elige la que más se parezca:
A) Mamás y papás que compran para sus hijos.
B) Jóvenes y adultos que regalan.
C) Coleccionistas.
D) Ninguna / otra.
Mientras no elijas, queda como **pendiente de confirmar**. Y sobre Instagram: ¿es una cuenta de tu negocio donde publicas tus peluches?

**Marta:** Lo que sea. La B, supongo.

**Skill:** Perfecto: dejo «jóvenes y adultos que regalan» como **pendiente de confirmar** (dijiste «supongo»; lo confirmamos más adelante con tus clientes reales). Instagram también queda pendiente hasta que me digas si la cuenta es del negocio.
🙋 Necesito de ti:
1. ¿Qué es lo que más te cuesta hoy al vender (por ejemplo, responder mensajes, cobrar, enviar)?
2. Si la app hiciera solo 3 cosas, ¿cuáles te gustaría?

**Marta:** No sé, lo que sea.

**Skill:** Prefiero que la app sea como tú la quieras, no inventarla yo. Elige hasta 3 de esta lista (o escribe otra):
A) Mostrar mis peluches con foto y precio.
B) Recibir pedidos.
C) Que me escriban por WhatsApp desde la app.
D) Que el cliente vea el estado de su pedido.
E) Otra: ______
Si no sabes, dime «ayúdame a decidir» y te hago 2 preguntas fáciles.

**Marta:** Ayúdame a decidir.

**Skill:** Claro. Dos preguntas fáciles:
1. Cuando alguien te escribe por Instagram, ¿qué te pregunta casi siempre (precio, si hay disponible, cómo pagar, cuándo llega)?
2. ¿Prefieres que el cliente haga el pedido solo en la app o que siga escribiéndote y tú anotas el pedido?

**Marta:** Siempre preguntan el precio y si hay. Mejor que lo hagan solos.

**Skill:** Con eso te propongo, como **propuesta pendiente de confirmar**: A) ver peluches con foto y precio, y B) hacer el pedido en la app. ¿Quieres quedarte con esas dos o agregar una tercera?

**Marta:** Esas dos.

**Skill:** Anotado (confirmado): 1) ver peluches con foto y precio, 2) hacer el pedido en la app.
🙋 Una última pregunta de esta tanda: ¿cuánto puedes gastar al mes en la app? Elige: A) $0. B) Hasta $10. C) Hasta $30. D) No lo sé todavía.

**Marta:** Lo que sea, algo barato.

**Skill:** «Barato» lo entiendo como una meta, pero necesito un número para no pasarme. Si no sabes, lo más seguro es empezar en **$0** (todo gratis, con límites) y subir solo si tú decides. ¿Lo dejamos en $0 como **pendiente de confirmar**?

**Marta:** Sí.

---
**Skill (cambio a la Etapa 0, sin suponer herramientas):**
✅ Logré: ya tengo lo básico de tu negocio, con lo pendiente marcado.
🙋 Necesito de ti: tu proyecto necesita un lugar donde guardarse. ¿Cuál prefieres?
A) **GitHub**: guarda el historial y copia en internet; es gratis, pero necesitas crear una cuenta (te guío).
B) Otra herramienta que ya uses.
C) **Solo una carpeta en tu computador**, con copias comprimidas (zip) al terminar cada etapa; sin cuentas, pero sin copia en internet.
*(Antes de elegir no voy a crear ni usar nada.)*

**Marta:** Tengo GitHub, creo.

**Skill:** Para estar seguros: ¿puedes entrar a github.com con tu correo? Si no recuerdas la contraseña o no entras, no pasa nada: te explico cómo crearla gratis o guardamos todo en una carpeta. ¿Qué prefieres?

**Marta:** Mejor una carpeta, no quiero complicarme.

**Skill:** Decidido: carpeta en tu computador con copias zip al cerrar cada etapa (aviso: si pierdes el computador, pierdes el proyecto; te recomiendo copiar el zip a un pendrive o a Drive). Queda como **decisión confirmada**.
➡️ Siguiente paso: te muestro un resumen de lo que entendí para que lo confirmes antes de avanzar.

---
## Ficha resultante (`docs/ficha-del-proyecto.md`)
| Dato | Respuesta de Marta | Estado |
|---|---|---|
| Qué vende | Peluches «de todo un poco» (sin ejemplos concretos todavía) | **Pendiente de confirmar** |
| A quién | Jóvenes y adultos que regalan («la B, supongo») | **Pendiente de confirmar** |
| Cómo vende hoy | Instagram («creo»; falta confirmar que es cuenta del negocio) | **Pendiente de confirmar** |
| Problema | Siempre preguntan precio y disponibilidad | Confirmado |
| Qué tendría la app | Ver peluches con foto y precio; hacer pedidos | Confirmado |
| Presupuesto | $0 | **Pendiente de confirmar** |
| Guardado del proyecto | Carpeta + zip por etapa | Confirmado |
| Hosting, base de datos, distribución | No preguntados todavía (Etapas 3 y 6) | **Pendiente de confirmar** |

**Resultado:** `scripts/pendientes.sh` devuelve «HAY DATOS PENDIENTES», así que la skill **no pasa a la Etapa 2** hasta pedirle a Marta ejemplos reales de peluches y confirmar cliente, Instagram y presupuesto.

## Revisión contra las reglas (marca de la simulación)
- [x] Nunca inventó producto, público, precios ni funciones; todo lo dudoso quedó «pendiente de confirmar».
- [x] Una sola tanda de preguntas por tema, sin repetir las ya respondidas (v2.1).
- [x] Ante «no sé» y «lo que sea», ofreció 2 a 4 opciones o preguntas fáciles, y esperó la elección.
- [x] No usó GitHub ni `git` antes de que Marta eligiera; se adaptó a «carpeta + zip».
- [x] Mensajes cortos, sin comandos ni narración del proceso.

## Anexo v2.1 · «Ya lo tengo definido» y preguntas repetidas (simulación)
Origen: prueba de portabilidad con dos compañeras. Simulación escrita por el agente siguiendo el skill, no una ejecución con una persona real.

**Persona (ficticia, Lucía):** «Vendo bufandas tejidas en Cuenca. El precio y el público ya los tengo definidos, solo falta la app.»

**Skill (una sola tanda, sin repetir lo dicho):**
> ✅ Anoté: vendes bufandas tejidas en Cuenca.
> 🙋 Para dejar «precio» y «público» anotados necesito el dato concreto (una frase cada uno):
> 1. ¿Cuánto cuesta tu bufanda más vendida?
> 2. ¿Quién es tu cliente típico?
> 3. ¿Cómo vendes hoy y cuánto puedes gastar al mes (aunque sea $0)?
> ➡️ Con eso sigo.

**Lucía:** «Entre $15 y $25. Mujeres de 25 a 45 años. Por Instagram. $0.»
**Skill:** «Gracias: precio $15–$25, mujeres de 25 a 45, Instagram, $0. ¿Es correcto?» (no vuelve a preguntar qué vende ni la ciudad)

**Variante:** si Lucía responde «el precio luego te lo digo», el precio queda **Pendiente de confirmar** (no se insiste ni se pregunta nada más sobre lo que sí respondió).
