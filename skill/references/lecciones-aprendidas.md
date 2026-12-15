# Lecciones aprendidas en pruebas reales (leer antes de la Etapa 4)
Las lecciones técnicas aplican **según las herramientas que el usuario haya elegido** (por ejemplo, las de Supabase solo si usa Supabase). Las de comunicación y proceso (26 a 29) aplican siempre.
1. **`npx expo install` puede estar bloqueado** por la red del entorno. Instala con `npm install paquete@versión` usando las versiones de `node_modules/expo/bundledNativeModules.json`.
2. **No crees un `+html.tsx` personalizado** en Expo Router estático: la página se ve pero se pierde el JavaScript. Agrega las etiquetas PWA con un script posterior a la exportación.
3. **Crea el cliente de Supabase de forma diferida** (en la primera llamada, no al importar el archivo). Al exportar la web, la página se prepara en un servidor sin almacenamiento del navegador y la exportación falla con "window is not defined".
4. **Si el usuario no activó el acceso automático a la API en Supabase**, las tablas no tienen permisos: escribe `grant` explícitos junto con las reglas RLS. Permite editar solo las columnas necesarias (así nadie se cambia el rol).
5. **Escribe en la base solo mediante funciones** (security definer) que revisen quién llama y calculen precios y totales en el servidor; no des INSERT/UPDATE directo a los clientes.
6. **Prueba las reglas RLS de verdad**: levanta un PostgreSQL local, simula los roles `anon`/`authenticated` y `auth.uid()`, y verifica que cada persona solo ve lo suyo. Haz una prueba de "mutación": rompe una regla a propósito y comprueba que alguna prueba falla.
7. **La demo nunca debe tocar la base real.** Elige el origen de datos por la sesión (demo = local, cuenta real = nube) y prueba que en modo demo no hay llamadas de red a la base.
8. **Verifica los datos que da el usuario** (por ejemplo, un URL de Supabase que terminaba en `.com` en vez de `.co`) y avísale de la corrección.
9. **El escáner de secretos marca palabras sensibles** (como el nombre de la clave de administrador de Supabase) aunque estén en comentarios: redacta "clave de administrador".
10. **Cuando el usuario da feedback tras probar, anota en la bitácora el error del agente** aunque sea pequeño (colores, textos, flujos mal pensados).
11. **Nunca tragues errores** (`.catch(() => {})`): todo botón que llama a la nube debe mostrar el mensaje real del servidor. Así el usuario (y tú) ven qué falló.
12. **Si el cliente debe ver algo que escribe el dueño** (respuestas, avisos), diseña desde el inicio la lectura por RLS "solo lo mío" y pruébala con dos clientes distintos.
13. **Barra inferior permanente:** las pantallas que se abren sobre las pestañas pierden la barra. Dibuja una barra por rol en el layout raíz y reserva espacio al final de cada pantalla.
14. **PWA en iPhone:** Expo exporta el viewport sin `viewport-fit=cover`; agrégalo, usa `apple-mobile-web-app-status-bar-style=black-translucent`, fija `html/body` (que no se desplace la página entera) y pide las zonas seguras con CSS `env(safe-area-inset-*)` en web (la librería de áreas seguras puede devolver 0). Márgenes laterales ≥18 px y barra flotante tipo vidrio (blur) separada de los bordes.
15. **Un navegador de escritorio no muestra el notch:** simula las zonas seguras con `Emulation.setSafeAreaInsetsOverride` (Chrome/Playwright) y pide al usuario una captura de su iPhone real antes de cerrar el diseño.
16. **Una decisión por pedido (como el envío) se pide una sola vez**, al final, no por producto. Pide a un compañero que pruebe el flujo completo antes de cerrar.
17. **En asistentes por reglas, evalúa primero el tema más específico** (envíos) y luego el general (precios); cuando no entienda, debe decirlo claro, contactar a la tienda y registrar la pregunta.
18. **Textos pequeños:** usa alturas mínimas (no fijas) e interlineado explícito; revisa también en escritorio (Safari) y automatiza una prueba de que ningún texto desborda su caja.
19. **Preguntas de salud o riesgos:** el asistente da una advertencia general y prudente, nunca recomienda un producto, y sugiere consultar a un médico o nutricionista.
20. **Menos texto por pantalla:** resumen arriba y detalles en secciones desplegables; prepara una carpeta para fotos reales de productos.
21. **Lo que el usuario descarta** (factura, impuestos, carrusel) va a una lista de «Versión 2».
22. **Una sola fuente para las imágenes de producto** (un componente usado en todas las pantallas: catálogo, detalle, carrito, pedidos y asistente).
23. **iPhone y teclado:** campos de texto de 16 px o más (si no, Safari hace zoom), ocultar la barra de pestañas con el teclado abierto y ajustar la altura a `visualViewport`. Deja siempre espacio positivo bajo la barra flotante y mídelo en una prueba.
24. **Expo Go sin costo:** si la app solo usa módulos incluidos en Expo Go, se publica con EAS Update (flujo manual de GitHub con el token como secreto, nunca en el chat) y se revisa el paquete en busca de llaves secretas antes de subirlo. Todo comportamiento solo-web necesita su equivalente nativo (por ejemplo, el teclado).
25. **Pruebas con compañeros (n=9, SUS 93.6):** aun con buen puntaje aparecieron fallos de lógica (envío duplicado, asistente que confunde temas, textos cortados). Siempre pide a otra persona que haga el flujo completo y registra sus hallazgos.
26. **No supongas:** en las pruebas reales el agente llegó a dar por hecho GitHub, la base de datos y el tipo de distribución. En la v2 todo eso se pregunta (con costos) y se registra como decisión del usuario.
27. **No supongas la información del negocio:** con una descripción vaga («negocio de peluches y quiero vender») se hacen preguntas de seguimiento (máx. 3 por mensaje) y los datos dudosos quedan «pendientes de confirmar» (`references/no-suponer.md`).
28. **Lenguaje simple:** el usuario no técnico no necesita saber qué comando corriste; dile qué lograste, qué necesitas de él y el siguiente paso. El detalle va a la bitácora.
29. **Pedidos de pasos al usuario:** de uno en uno, con el texto exacto del botón; nunca pidas contraseñas o tokens en el chat.

30. **No repitas preguntas ni las repartas en varios mensajes:** en la prueba de portabilidad con dos compañeras, el agente volvió a preguntar datos ya dichos y soltó las preguntas de a pocas, alargando la conversación. Revisa lo ya respondido (chat y ficha), pregunta solo lo que falta y todo junto en una sola tanda.
31. **«Ya lo tengo definido» no es un dato:** si la persona lo dice sin dar cifras, una pregunta de validación por aspecto clave (precio, público, qué vende), todas juntas; si no responde, queda pendiente de confirmar. Así se evita tanto suponer como interrogar de más.
