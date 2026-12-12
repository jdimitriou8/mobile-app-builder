// Supabase FALSO en memoria para probar la app sin la nube. Imita las reglas: cada cliente ve lo suyo, el dueño todo.
const fs = require('fs');
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const products = JSON.parse(fs.readFileSync(__dirname + '/products.json', 'utf8'));
const USERS = { 'cli@x.com': { id: 'c1', rol: 'cliente', nombre: 'Ana', telefono: '+593 98 111 2222' }, 'cli2@x.com': { id: 'c2', rol: 'cliente', nombre: 'Beto', telefono: '' }, 'dueno@x.com': { id: 'd1', rol: 'dueno', nombre: 'Dueña', telefono: '+593 99 000 0000' } };
module.exports = async function install(page) {
  const db = { orders: [], questions: [], nextOrder: 1050, nextQ: 1 };
  const log = [];
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'content-type': 'application/json' };
  let current = null;
  const userById = (id) => Object.values(USERS).find((u) => u.id === id);
  await page.route('https://gajsavhhtyysubsbpvem.supabase.co/**', async (r) => {
    const req = r.request(); const u = new URL(req.url()); const path = u.pathname; const m = req.method();
    if (m === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
    log.push(`${m} ${path}`);
    const ok = (body, status = 200) => r.fulfill({ status, headers: cors, body: JSON.stringify(body) });
    const err = (msg, status = 400) => ok({ message: msg }, status);
    const auth = req.headers()['authorization'] || '';
    let uid = null; try { uid = JSON.parse(Buffer.from(auth.split(' ')[1].split('.')[1], 'base64url').toString()).sub; } catch {}
    const me = uid && userById(uid); const isOwner = me && me.rol === 'dueno';
    if (path.endsWith('/auth/v1/token')) {
      const body = JSON.parse(req.postData() || '{}'); const us = USERS[body.email];
      if (!us || body.password !== '12345678') return ok({ error: 'invalid_grant', msg: 'Invalid login credentials', error_description: 'Invalid login credentials' }, 400);
      const jwt = `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: us.id, role: 'authenticated', exp: Math.floor(Date.now() / 1000) + 3600 })}.sig`;
      return ok({ access_token: jwt, token_type: 'bearer', expires_in: 3600, refresh_token: 'r-' + us.id, user: { id: us.id, aud: 'authenticated', role: 'authenticated', email: body.email, app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() } });
    }
    if (path.endsWith('/auth/v1/logout')) return r.fulfill({ status: 204, headers: cors });
    if (path.endsWith('/rest/v1/products')) return ok(products);
    if (!me) return err('JWT required', 401);
    if (path.endsWith('/rest/v1/profiles')) {
      if (m === 'PATCH') { const b = JSON.parse(req.postData()); Object.assign(me, { nombre: b.nombre, telefono: b.telefono }); return r.fulfill({ status: 204, headers: cors }); }
      return ok({ nombre: me.nombre, rol: me.rol, telefono: me.telefono });
    }
    if (path.endsWith('/rest/v1/orders')) return ok(db.orders.filter((o) => isOwner || o.user_id === me.id).map((o) => ({ ...o, profiles: { nombre: userById(o.user_id).nombre, telefono: userById(o.user_id).telefono } })));
    if (path.endsWith('/rest/v1/questions')) return ok(db.questions.filter((q) => isOwner || q.user_id === me.id));
    if (path.includes('/rest/v1/rpc/')) {
      const fn = path.split('/rpc/')[1]; const a = JSON.parse(req.postData() || '{}'); const now = new Date().toISOString();
      const own = (id) => db.orders.find((o) => o.id === id && o.user_id === me.id);
      if (fn === 'crear_pedido') {
        let sub = 0; const items = [];
        for (const it of a.p_items) { const p = products.find((x) => x.id === it.productId); if (!p || it.qty < 1 || it.qty > 99) return err('Productos o cantidades no válidos.');
          const unit = it.qty >= p.wholesale_min_qty ? p.wholesale_price : p.price; sub += unit * it.qty; items.push({ productId: p.id, name: p.name, emoji: p.emoji, qty: it.qty, unitPrice: unit }); }
        const ship = a.p_shipping === 'servientrega' ? 5 : 7;
        const o = { id: db.nextOrder++, user_id: me.id, customer: me.nombre || 'Cliente', customer_phone: me.telefono, items, subtotal: sub, shipping: ship, shipping_method: a.p_shipping, total: sub + ship, payment: 'pendiente', demo_outcome: a.p_outcome, created_at: now, verified_at: null, rejected_at: null, notices: [], delay_report: null };
        db.orders.push(o); return ok(o);
      }
      if (fn === 'resolver_pago') { const o = own(a.p_order_id); if (!o || o.payment !== 'pendiente') return err('Pedido no encontrado o ya revisado.');
        if (o.demo_outcome === 'valido') { o.payment = 'verificado'; o.verified_at = now; } else { o.payment = 'rechazado'; o.rejected_at = now; o.notices.push({ at: now, channel: 'app', auto: true, kind: 'pago' }); } return ok(o); }
      if (fn === 'reenviar_comprobante') { const o = own(a.p_order_id); if (!o || o.payment !== 'rechazado') return err('Pedido no encontrado o sin pago rechazado.'); o.payment = 'pendiente'; o.demo_outcome = a.p_outcome; return ok(o); }
      if (fn === 'reportar_demora') { const o = own(a.p_order_id); if (!o || o.payment !== 'verificado' || o.delay_report) return err('No se puede reportar demora en este pedido.'); o.delay_report = { at: now, simulated: !!a.p_simulated }; return ok(o); }
      if (fn === 'responder_demora') { if (!isOwner) return err('Solo el dueño puede hacer esto.'); const o = db.orders.find((x) => x.id === a.p_order_id); if (!o || !o.delay_report) return err('No hay un reporte de demora pendiente.'); o.delay_report.resolution = { at: now, outcome: a.p_outcome }; return ok(o); }
      if (fn === 'avisar_cliente') { if (!isOwner) return err('Solo el dueño puede hacer esto.'); const o = db.orders.find((x) => x.id === a.p_order_id); if (!o || o.payment !== 'rechazado') return err('El pedido no tiene un pago rechazado.'); o.notices.push({ at: now, channel: a.p_channel, auto: false, kind: 'pago' }); return ok(o); }
      if (fn === 'crear_pregunta') { const q = { id: db.nextQ++, user_id: me.id, customer: me.nombre || 'Cliente', phone: me.telefono, text: a.p_text, reason: a.p_reason, status: 'pendiente', created_at: now, handled_at: null }; db.questions.push(q); return ok(q); }
      if (db.failRpc === fn) return err('Fallo simulado del servidor');
      if (fn === 'responder_pregunta') { if (!isOwner) return err('Solo el dueño puede hacer esto.'); const t = String(a.p_answer || '').trim(); if (!t) return err('La respuesta debe tener entre 1 y 1000 caracteres.'); const q = db.questions.find((x) => x.id === a.p_id); if (!q || q.status !== 'pendiente') return err('Pregunta no encontrada o ya atendida.'); q.status = 'atendida'; q.handled_at = now; q.answer = t; return ok(q); }
      if (fn === 'atender_pregunta') { if (!isOwner) return err('Solo el dueño puede hacer esto.'); const q = db.questions.find((x) => x.id === a.p_id); if (!q || q.status !== 'pendiente') return err('Pregunta no encontrada o ya atendida.'); q.status = 'atendida'; q.handled_at = now; return ok(q); }
    }
    return err('ruta no simulada: ' + path, 404);
  });
  return { db, log };
};
