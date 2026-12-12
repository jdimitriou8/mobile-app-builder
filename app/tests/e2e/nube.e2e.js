// Prueba de punta a punta en navegador con un Supabase FALSO en memoria (fake-supabase.js).
// Uso: 1) npm run build:web  2) servir app/dist con el prefijo /mobile-app-builder en el puerto 8099  3) node tests/e2e/nube.e2e.js
const { chromium } = require('playwright');
const install = require('./fake-supabase.js');
const U = 'http://localhost:8099/mobile-app-builder/';
const T = (c, msg) => { console.log((c ? 'OK   ' : 'FALLA') + ' ' + msg); if (!c) process.exitCode = 1; };
async function login(p, email) { await p.goto(U + 'ingresar'); await p.waitForTimeout(500); await p.getByTestId('in-email').fill(email); await p.getByTestId('in-password').fill('12345678'); await p.getByTestId('in-submit').click(); await p.waitForTimeout(1500); }
async function buy(p, { ship = 'servientrega', outcome = 'valido' } = {}) {
  await p.goto(U + 'catalogo'); await p.waitForTimeout(1200);
  await p.getByText('Whey', { exact: false }).first().click(); await p.waitForTimeout(500);
  await p.getByTestId('ship-' + ship).click(); await p.getByTestId('add-to-cart').click();
  await p.goto(U + 'carrito'); await p.waitForTimeout(1200);
  await p.getByTestId('attach').click();
  if (outcome !== 'valido') await p.getByText('Monto no coincide').click();
  await p.getByTestId('confirm').click(); await p.waitForTimeout(3500);
}
(async () => {
  const b = await chromium.launch();
  // 1) DEMO: nunca toca la nube
  { const ctx = await b.newContext({ viewport: { width: 430, height: 900 } }); const p = await ctx.newPage(); const { log } = await install(p); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(U); await p.getByTestId('demo-cliente').click(); await p.waitForTimeout(600);
    await buy(p); await p.goto(U + 'asistente'); await p.waitForTimeout(800);
    await p.getByTestId('chat-input').fill('bla xyz raro'); await p.getByTestId('chat-send').click(); await p.waitForTimeout(1000);
    await p.goto(U); await p.waitForTimeout(600); await p.getByTestId('switch-role').click(); await p.waitForTimeout(1500);
    T(log.filter(l => /rest\/v1|rpc/.test(l)).length === 0, 'DEMO: cero llamadas a pedidos/preguntas/productos/funciones de la nube (' + log.length + ' llamadas en total: ' + [...new Set(log)].join(', ') + ')');
    T(errs.length === 0, 'DEMO sin errores'); await ctx.close(); }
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
  await pd.getByTestId('handled-1').click(); await pd.waitForTimeout(1200);
  T(fakeD.db.questions[0].status === 'atendida', 'dueño marca la pregunta como atendida en la nube');
  await pd.getByText(/^Pagos rechazados \(/).click(); await pd.waitForTimeout(300); await pd.getByText('Ver pedido, contacto y avisar').click(); await pd.waitForTimeout(800);
  T((await pd.getByTestId('contact-phone').innerText()).includes('+593 99 555 1234'), 'dueño ve el teléfono real actualizado en el pedido rechazado');
  await pd.getByTestId('notify-whatsapp').click(); await pd.waitForTimeout(1000);
  T(fakeD.db.orders[1].notices.length === 2, 'dueño avisa por WhatsApp (guardado en la nube)');
  T(errsA.length + errsD.length === 0, 'sin errores de página (' + [...errsA, ...errsD].join('|') + ')');
  await b.close();
})();
