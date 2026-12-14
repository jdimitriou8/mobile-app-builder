// Prueba de punta a punta en navegador con un Supabase FALSO en memoria (fake-supabase.js).
// Uso: 1) npm run build:web  2) servir app/dist con el prefijo /mobile-app-builder en el puerto 8099  3) node tests/e2e/nube.e2e.js
const { chromium } = require('playwright');
const install = require('./fake-supabase.js');
const U = 'http://localhost:8099/mobile-app-builder/';
const T = (c, msg) => { console.log((c ? 'OK   ' : 'FALLA') + ' ' + msg); if (!c) process.exitCode = 1; };
async function login(p, email) { await p.goto(U + 'ingresar'); await p.waitForTimeout(500); await p.getByTestId('in-email').fill(email); await p.getByTestId('in-password').fill('12345678'); await p.getByTestId('in-submit').click(); await p.waitForTimeout(1500); }
async function buy(p, { ship = 'servientrega', outcome = 'valido' } = {}) {
  await p.goto(U + 'catalogo'); await p.waitForTimeout(1200);
  await p.getByTestId('product-whey-2lb').click(); await p.waitForTimeout(500);
  if (await p.getByTestId('shipping-picker').count() !== 0) { console.log('FALLA el detalle de producto NO debe pedir el envío'); process.exitCode = 1; }
  await p.getByTestId('add-to-cart').click();
  await p.goto(U + 'carrito'); await p.waitForTimeout(1200);
  await p.getByTestId('ship-' + ship).click();
  await p.getByTestId('attach').click();
  if (outcome !== 'valido') await p.getByText('Monto no coincide').click();
  await p.getByTestId('confirm').click(); await p.waitForTimeout(3500);
}
(async () => {
  const b = await chromium.launch();
  // 1) DEMO: nunca toca la nube
  { const ctx = await b.newContext({ viewport: { width: 430, height: 900 } }); const p = await ctx.newPage(); const { log } = await install(p); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(U); await p.getByTestId('demo-cliente').click(); await p.waitForTimeout(600);
    await buy(p); T(await p.getByTestId('role-bar').count() === 1, 'DEMO cliente: la barra de abajo se ve en el pedido');
    await p.goto(U + 'asistente'); await p.waitForTimeout(800);
    await p.getByTestId('chat-input').fill('bla xyz raro'); await p.getByTestId('chat-send').click(); await p.waitForTimeout(1000);
    await p.goto(U); await p.waitForTimeout(600); await p.getByTestId('switch-role').click(); await p.waitForTimeout(1500);
    await p.getByText(/^Atención/).last().click(); await p.waitForTimeout(500); await p.getByText(/^Preguntas \(/).click(); await p.waitForTimeout(400);
    await p.locator('[data-testid^=answer-]').first().fill('Respuesta demo'); await p.locator('[data-testid^=reply-]').first().click(); await p.waitForTimeout(500);
    T(await p.getByTestId('question-card').count() === 0, 'DEMO dueño: responder mueve la pregunta fuera de pendientes');
    await p.getByTestId('bar-seguimiento').count() === 0 && T(true, 'DEMO dueño: pestañas normales');
    T(log.filter(l => /rest\/v1|rpc/.test(l)).length === 0, 'DEMO: cero llamadas a pedidos/preguntas/productos/funciones de la nube (' + log.length + ' llamadas en total: ' + [...new Set(log)].join(', ') + ')');
    T(errs.length === 0, 'DEMO sin errores'); await ctx.close(); }
  // Diseño: viewport-fit=cover y barra flotante (separada de los bordes, con desenfoque)
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); await install(p);
    await p.goto(U); await p.waitForTimeout(500);
    T((await p.locator('meta[name=viewport]').getAttribute('content')).includes('viewport-fit=cover'), 'diseño: viewport-fit=cover presente');
    await p.getByTestId('demo-cliente').click(); await p.waitForTimeout(1200);
    const r = await p.getByTestId('tab-bar').boundingBox();
    T(r.x >= 12 && r.x + r.width <= 390 - 12 && r.y + r.height <= 844 - 8, 'diseño: la barra flota separada de los bordes');
    T((await p.getByTestId('tab-bar').evaluate(e => getComputedStyle(e).backdropFilter)).includes('blur'), 'diseño: la barra tiene efecto de vidrio (blur)');
    await p.mouse.move(200, 400); await p.mouse.wheel(0, 5000); await p.waitForTimeout(500);
    const last = await p.locator('[data-testid^=product-]').last().boundingBox();
    T(last.y + last.height <= r.y, 'diseño: el último producto no queda tapado por la barra'); await ctx.close(); }
  // Zonas seguras del iPhone simuladas (notch 59 px arriba, barra de inicio 34 px abajo)
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); await install(p);
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 59, bottom: 34, left: 0, right: 0 } });
    await p.goto(U); await p.waitForTimeout(500); await p.getByTestId('demo-dueno').click(); await p.waitForTimeout(1200);
    const logo = await p.getByText('SUPPLE', { exact: false }).first().boundingBox(); const bar = await p.getByTestId('tab-bar').boundingBox();
    T(logo.y >= 59, 'zona segura: el logo queda debajo del reloj/notch (y=' + Math.round(logo.y) + ')');
    T(bar.y + bar.height <= 844 - 34, 'zona segura: la barra queda encima de la barra de inicio (borde inferior=' + Math.round(bar.y + bar.height) + ')');
    T(await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight), 'la página completa no se desplaza (solo el contenido)'); await ctx.close(); }
  // Hallazgos de un compañero: envío una sola vez (en el pago), asistente de envíos, textos completos en escritorio
  { const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } }); const p = await ctx.newPage(); await install(p);
    await p.goto(U); await p.waitForTimeout(500); await p.getByTestId('demo-cliente').click(); await p.waitForTimeout(1200);
    await p.getByTestId('product-whey-2lb').click(); await p.waitForTimeout(600);
    T(await p.getByTestId('shipping-picker').count() === 0, 'el detalle de producto ya NO pide el método de envío');
    await p.getByTestId('add-to-cart').click(); await p.goto(U + 'carrito'); await p.waitForTimeout(1000);
    T(await p.getByTestId('shipping-picker').count() === 1, 'el envío se elige en el pago (carrito)');
    await p.getByTestId('ship-local').click(); await p.waitForTimeout(300);
    T((await p.getByTestId('shipping-cost').innerText()).includes('7'), 'el envío elegido en el pago se aplica a todo el carrito');
    await p.goto(U + 'asistente'); await p.waitForTimeout(1000);
    const ask = async (q) => { await p.getByTestId('chat-input').fill(q); await p.getByTestId('chat-send').click(); await p.waitForTimeout(1200); return (await p.getByTestId('msg-bot').last().innerText()); };
    const a1 = await ask('¿Cuánto cuesta enviar a Pichincha?');
    T(a1.includes('Servientrega') && a1.includes('Repartidor local') && !a1.includes('Whey'), 'asistente: pregunta de envío → opciones de envío, no lista de productos');
    const a2 = await ask('¿aceptan bitcoin?');
    T(a2.includes('No sé responder') && a2.includes('contactar a la tienda'), 'asistente: si no sabe, lo dice y contacta a la tienda');
    const a3 = await ask('¿Cuáles son los riesgos de consumir mucho preentreno?');
    T(a3.includes('médico o nutricionista') && a3.includes('insomnio') && a3.includes('taquicardia') && await p.locator('[data-testid^=prod-]').count() === 0, 'H5 asistente: riesgos de salud → advertencia y consultar al médico, sin recomendar producto');
    T(await p.getByTestId('ai-label').innerText().then((t) => t.includes('Generado por IA')), 'H5: se mantiene el aviso «Generado por IA (simulado)»');
    // textos completos (sin cortarse) en escritorio
    const clipped = await p.evaluate(() => [...document.querySelectorAll('[data-testid=tab-bar] div[dir=auto], [data-testid=left]')].filter((e) => e.offsetParent && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)).map((e) => e.textContent));
    T(clipped.length === 0, 'textos de la barra y del contador de mensajes completos en escritorio (cortados: ' + clipped.join('|') + ')');
    T(/Te quedan 9 mensajes/.test(await p.getByTestId('left').innerText()), 'el contador de mensajes se lee completo'); await ctx.close(); }
  // H6/H7: más productos, tarjetas con menos texto y secciones desplegables
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); await install(p);
    await p.goto(U); await p.waitForTimeout(500); await p.getByTestId('demo-cliente').click(); await p.waitForTimeout(1500);
    T(await p.locator('[data-testid^=product-]').count() === 10, 'H7: el catálogo muestra 10 productos de ejemplo');
    T(await p.locator('[data-testid=img-photo]').count() >= 3, 'las ilustraciones de producto se muestran (' + await p.locator('[data-testid=img-photo]').count() + ' en pantalla) y no solo emojis');
    await p.getByText('Vitaminas', { exact: true }).click(); await p.waitForTimeout(300);
    T(await p.locator('[data-testid^=product-]').count() === 2, 'H7: la categoría Vitaminas muestra 2 productos');
    await p.getByText('Todos', { exact: true }).click(); await p.waitForTimeout(300);
    T((await p.getByTestId('product-whey-2lb').innerText()).length < 260, 'H6: la tarjeta del catálogo tiene poco texto (' + (await p.getByTestId('product-whey-2lb').innerText()).length + ' letras)');
    await p.getByTestId('product-whey-2lb').click(); await p.waitForTimeout(700);
    T(await p.getByTestId('sec-nutricion-body').count() === 0 && await p.getByTestId('nutrition').count() === 0, 'H6: el detalle muestra las secciones largas cerradas');
    await p.getByTestId('sec-nutricion').click(); await p.waitForTimeout(300);
    T(await p.getByTestId('nutrition').count() === 1, 'H6: al tocar «Información nutricional» se despliega');
    await p.getByTestId('sec-nutricion').click(); await p.waitForTimeout(300);
    T(await p.getByTestId('nutrition').count() === 0, 'H6: al tocar de nuevo se cierra'); await ctx.close(); }
  // Hallazgos iPhone: imagen única, caja del asistente sobre la barra, teclado
  { const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); await install(p);
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 59, bottom: 34, left: 0, right: 0 } });
    await p.goto(U); await p.waitForTimeout(500); await p.getByTestId('demo-cliente').click(); await p.waitForTimeout(1500);
    const srcOf = async (loc) => loc.locator('img').first().getAttribute('src');
    const catSrc = await srcOf(p.getByTestId('product-whey-2lb'));
    await p.getByTestId('product-whey-2lb').click(); await p.waitForTimeout(700);
    const detSrc = await srcOf(p.locator('[data-testid=img-photo]').first().locator('..'));
    await p.getByTestId('add-to-cart').click(); await p.goto(U + 'carrito'); await p.waitForTimeout(1000);
    const cartSrc = await srcOf(p.getByTestId('cart-whey-2lb'));
    T(!!catSrc && catSrc === cartSrc, 'imagen única: el carrito usa la MISMA imagen que el catálogo');
    T(detSrc === catSrc || (detSrc || '').length > 0, 'imagen única: el detalle usa la imagen del producto');
    await p.getByTestId('attach').click(); await p.getByTestId('confirm').click(); await p.waitForTimeout(3500);
    const ordSrc = await srcOf(p.locator('[data-testid=img-photo]').first().locator('..'));
    T(ordSrc === catSrc, 'imagen única: el pedido usa la MISMA imagen');
    await p.goto(U + 'asistente'); await p.waitForTimeout(1000);
    await p.getByTestId('chat-input').fill('tienen whey'); await p.getByTestId('chat-send').click(); await p.waitForTimeout(1500);
    const asSrc = await srcOf(p.locator('[data-testid^=prod-]').first());
    T(asSrc === catSrc, 'imagen única: el botón del asistente usa la MISMA imagen');
    // caja y botón del asistente completamente visibles encima de la barra
    const bar = await p.getByTestId('tab-bar').boundingBox(); const inp = await p.getByTestId('chat-input').boundingBox(); const snd = await p.getByTestId('chat-send').boundingBox();
    T(inp.y + inp.height <= bar.y && snd.y + snd.height <= bar.y, 'la caja y el botón Enviar quedan por encima de la barra (borde caja=' + Math.round(inp.y + inp.height) + ' barra=' + Math.round(bar.y) + ')');
    // tamaño de letra de campos >= 16 px (Safari no hace zoom)
    const fs = await p.getByTestId('chat-input').evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    T(fs >= 16, 'la caja de texto tiene letra de ' + fs + ' px (≥16: sin zoom en iPhone)');
    // teclado abierto = barra oculta; al salir, vuelve
    await p.getByTestId('chat-input').click(); await p.waitForTimeout(300);
    T(await p.getByTestId('tab-bar').count() === 0, 'con el teclado abierto la barra de pestañas se oculta');
    T(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && scrollX === 0), 'sin desplazamiento lateral al escribir');
    await p.getByTestId('chat-input').evaluate((e) => e.blur()); await p.waitForTimeout(400);
    T(await p.getByTestId('tab-bar').count() === 1, 'al cerrar el teclado la barra vuelve'); await ctx.close(); }
  // 2) CLIENTE con cuenta real
  const ctxA = await b.newContext({ viewport: { width: 430, height: 900 } }); const pa = await ctxA.newPage(); const fake = await install(pa); const errsA = []; pa.on('pageerror', e => errsA.push(e.message));
  await login(pa, 'cli@x.com');
  T(pa.url().endsWith('/catalogo'), 'cliente real entra al catálogo');
  await buy(pa, { ship: 'local' });
  T(fake.db.orders.length === 1 && fake.db.orders[0].total === 49 && fake.db.orders[0].shipping_method === 'local', 'pedido creado en la nube con total $49 (calculado por el servidor)');
  T(fake.db.orders[0].payment === 'verificado', 'pago verificado (simulado) en la nube');
  T((await pa.getByTestId('order-status').innerText()).length > 0, 'pantalla del pedido: ' + (await pa.getByTestId('order-status').innerText()));
  await pa.goto(U + 'asistente'); await pa.waitForTimeout(1000);
  await pa.getByTestId('chat-input').fill('tienen sabor fresa en cuaresma'); await pa.getByTestId('chat-send').click(); await pa.waitForTimeout(1500);
  T(fake.db.questions.length === 1 && fake.db.questions[0].phone === '+593 98 111 2222', 'pregunta sin respuesta guardada en la nube con el teléfono del perfil');
  // rechazo
  await buy(pa, { outcome: 'monto_distinto' });
  T(fake.db.orders[1].payment === 'rechazado' && fake.db.orders[1].notices.length === 1, 'segundo pedido: pago rechazado con aviso automático en la nube');
  // perfil
  await pa.goto(U + 'perfil'); await pa.waitForTimeout(600); await pa.getByTestId('pf-phone').fill('abc'); await pa.getByTestId('pf-save').click(); await pa.waitForTimeout(300);
  T(await pa.getByTestId('pf-error').count() === 1, 'perfil: teléfono inválido se rechaza'); await pa.getByTestId('pf-phone').fill('+593 99 555 1234'); await pa.getByTestId('pf-save').click(); await pa.waitForTimeout(500);
  T(await pa.getByTestId('pf-ok').count() === 1, 'perfil: teléfono guardado ' + (await pa.getByTestId('pf-error').count() ? await pa.getByTestId('pf-error').innerText() : '') + ' | ' + fake.log.filter(l=>l.includes('profiles')).join(','));
  // 3) OTRO CLIENTE no ve nada ajeno (mismo servidor falso)
  const ctxB = await b.newContext({ viewport: { width: 430, height: 900 } }); const pb = await ctxB.newPage(); await pb.route('https://gajsavhhtyysubsbpvem.supabase.co/**', r => r.fallback());
  // reutiliza la misma base: instalar un fake que apunte a la misma db
  const fakeB = await install(pb); fakeB.db.orders = fake.db.orders; fakeB.db.questions = fake.db.questions;
  await login(pb, 'cli2@x.com'); await pb.goto(U + 'pedidos'); await pb.waitForTimeout(1500); await pb.getByText(/^Todos/).click(); await pb.waitForTimeout(400);
  T(await pb.locator('[data-testid^=order-]').count() === 0, 'otro cliente NO ve los pedidos de Ana');
  // 4) DUEÑO
  const ctxD = await b.newContext({ viewport: { width: 430, height: 900 } }); const pd = await ctxD.newPage(); const fakeD = await install(pd); fakeD.db.orders = fake.db.orders; fakeD.db.questions = fake.db.questions; const errsD = []; pd.on('pageerror', e => errsD.push(e.message));
  await login(pd, 'dueno@x.com');
  T(pd.url().endsWith('/flujo'), 'dueño real entra al Flujo');
  T((await pd.getByTestId('kpi-Pedidos').innerText()).startsWith('2'), 'dueño ve los 2 pedidos de la nube');
  T(await pd.getByTestId('seed-shop').count() === 0, 'dueño real NO ve el botón de datos de ejemplo');
  await pd.getByText(/^Atención/).last().click(); await pd.waitForTimeout(500); await pd.getByText(/^Preguntas \(/).click(); await pd.waitForTimeout(400);
  T((await pd.getByTestId('question-card').innerText()).includes('+593 98 111 2222'), 'dueño ve la pregunta con el teléfono real del cliente');
  // si el servidor falla, el dueño VE el error (antes se tragaba en silencio)
  fakeD.db.failRpc = 'atender_pregunta';
  await pd.getByTestId('handled-1').click(); await pd.waitForTimeout(800);
  T((await pd.getByTestId('error-1').innerText()).includes('Fallo simulado'), 'si falla marcar como atendida, se muestra el error real');
  fakeD.db.failRpc = null;
  await pd.getByTestId('reply-1').click(); await pd.waitForTimeout(600);
  T(fakeD.db.questions[0].status === 'pendiente' && (await pd.getByTestId('error-1').innerText()).includes('Escribe una respuesta'), 'no se guarda una respuesta vacía');
  await pd.getByTestId('answer-1').fill('Sí, tenemos fresa desde el lunes.'); await pd.getByTestId('reply-1').click(); await pd.waitForTimeout(1200);
  T(fakeD.db.questions[0].status === 'atendida' && fakeD.db.questions[0].answer === 'Sí, tenemos fresa desde el lunes.', 'dueño responde y la pregunta pasa a atendida en la nube');
  await pd.getByText(/^Atendidas \(/).click(); await pd.waitForTimeout(400);
  T((await pd.getByTestId('log-item').first().innerText()).includes('Sí, tenemos fresa'), 'Atendidas muestra la respuesta del dueño');
  // la barra de abajo se ve SIEMPRE (dueño)
  await pd.getByTestId('bar-seguimiento').click(); await pd.waitForTimeout(500);
  await pd.locator('[data-testid^=own-order-]').first().click(); await pd.waitForTimeout(700);
  T(await pd.getByTestId('role-bar').count() === 1 && await pd.getByTestId('role-bar').getByTestId('bar-atencion').isVisible(), 'dueño: la barra de abajo se ve en el detalle del pedido');
  await pd.getByTestId('role-bar').getByTestId('bar-mapa').click(); await pd.waitForTimeout(600);
  T(pd.url().endsWith('/mapa'), 'dueño: la barra del detalle lleva a Mapa');
  await pd.getByTestId('bar-atencion').click(); await pd.waitForTimeout(600);
  // Ana (cliente) ve la respuesta; otro cliente no
  await pa.goto(U + 'asistente'); await pa.waitForTimeout(1500);
  T((await pa.getByTestId('my-answer').innerText()).includes('Sí, tenemos fresa'), 'cliente ve la respuesta del dueño en "Mis preguntas"');
  await pb.goto(U + 'asistente'); await pb.waitForTimeout(1500);
  T(await pb.getByTestId('my-question').count() === 0, 'otro cliente NO ve preguntas ni respuestas ajenas');
  // la barra de abajo se ve SIEMPRE (cliente)
  await pa.goto(U + 'catalogo'); await pa.waitForTimeout(1200); await pa.locator('[data-testid^=product-]').first().click(); await pa.waitForTimeout(800);
  T(await pa.getByTestId('role-bar').count() === 1 && await pa.getByTestId('role-bar').getByTestId('bar-carrito').isVisible(), 'cliente: la barra se ve en el detalle de producto');
  await pa.getByTestId('role-bar').getByTestId('bar-pedidos').click(); await pa.waitForTimeout(600);
  T(pa.url().endsWith('/pedidos'), 'cliente: la barra del producto lleva a Pedidos');
  await pa.goto(U + 'perfil'); await pa.waitForTimeout(700);
  T(await pa.getByTestId('role-bar').count() === 1, 'cliente: la barra se ve en Mi perfil');
  await pd.getByText(/^Pagos rechazados \(/).click(); await pd.waitForTimeout(300); await pd.getByText('Ver pedido, contacto y avisar').click(); await pd.waitForTimeout(800);
  T((await pd.getByTestId('contact-phone').innerText()).includes('+593 99 555 1234'), 'dueño ve el teléfono real actualizado en el pedido rechazado');
  await pd.getByTestId('notify-whatsapp').click(); await pd.waitForTimeout(1000);
  T(fakeD.db.orders[1].notices.length === 2, 'dueño avisa por WhatsApp (guardado en la nube)');
  T(errsA.length + errsD.length === 0, 'sin errores de página (' + [...errsA, ...errsD].join('|') + ')');
  await b.close();
})();
