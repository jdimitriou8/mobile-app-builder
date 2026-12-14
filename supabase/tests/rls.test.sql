-- Pruebas de seguridad (RLS) del Incremento 5 y 6. Cada "OK" es una regla que se cumple; si una falla, se detiene.
\set ON_ERROR_STOP on
\set A '11111111-1111-1111-1111-111111111111'
\set B '22222222-2222-2222-2222-222222222222'
\set D '99999999-9999-9999-9999-999999999999'

insert into auth.users (id, email, raw_user_meta_data) values
  (:'A', 'a@ejemplo.com', '{"nombre":"Ana"}'), (:'B', 'b@ejemplo.com', '{"nombre":"Beto"}'), (:'D', 'd@ejemplo.com', '{"nombre":"Dueña"}');
update public.profiles set rol = 'dueno' where id = :'D';
update public.profiles set telefono = '0990000001' where id = :'A';

-- Función auxiliar: ejecuta una consulta como una persona y dice si falló.
create function pg_temp.falla(q text, quien uuid, rol_db text default 'authenticated') returns boolean language plpgsql as $$
begin
  perform set_config('request.jwt.claim.sub', coalesce(quien::text, ''), false);
  execute 'set local role ' || rol_db;
  begin execute q; reset role; return false;
  exception when others then reset role; return true; end;
end $$;
create function pg_temp.cuenta(q text, quien uuid, rol_db text default 'authenticated') returns bigint language plpgsql as $$
declare n bigint;
begin
  perform set_config('request.jwt.claim.sub', coalesce(quien::text, ''), false);
  execute 'set local role ' || rol_db;
  execute 'select count(*) from (' || q || ') t' into n;
  reset role; return n;
end $$;
create function pg_temp.ok(cond boolean, msg text) returns void language plpgsql as $$
begin if not cond then raise exception 'FALLÓ: %', msg; end if; raise notice 'OK: %', msg; end $$;

begin;
-- 1. Perfiles y roles
select pg_temp.ok((select rol from public.profiles where id = :'A') = 'cliente', 'una cuenta nueva siempre nace como cliente');
select pg_temp.ok(pg_temp.falla($q$update public.profiles set rol = 'dueno' where id = '11111111-1111-1111-1111-111111111111'$q$, :'A'::uuid), 'un cliente NO puede volverse dueño desde la app');
select pg_temp.ok(not pg_temp.falla($q$update public.profiles set nombre = 'Ana M.' where id = '11111111-1111-1111-1111-111111111111'$q$, :'A'::uuid), 'un cliente sí puede editar su propio nombre');
select pg_temp.ok(pg_temp.cuenta('select * from public.profiles', :'A'::uuid) = 1, 'un cliente solo ve su propio perfil');
select pg_temp.ok(pg_temp.cuenta('select * from public.profiles', :'D'::uuid) = 3, 'el dueño ve todos los perfiles');
select pg_temp.ok(pg_temp.falla('select * from public.profiles', null, 'anon'), 'sin sesión no se ve ningún perfil');

-- 2. Catálogo público, pero solo lectura
select pg_temp.ok(pg_temp.cuenta('select * from public.products', null, 'anon') = 10, 'el catálogo es público (10 productos)');
select pg_temp.ok(pg_temp.falla($q$update public.products set price = 1$q$, :'A'::uuid), 'nadie cambia precios desde la app');
select pg_temp.ok(pg_temp.falla($q$update public.products set price = 1$q$, :'D'::uuid), 'ni siquiera el dueño cambia precios desde la app');

-- 3. Crear pedidos: la base calcula los precios
select set_config('request.jwt.claim.sub', :'A', false);
set local role authenticated;
select pg_temp.ok((select total from public.crear_pedido('[{"productId":"whey-2lb","qty":1}]', 'servientrega', 'valido')) = 47, 'pedido de 1 whey por Servientrega = $42 + $5');
select pg_temp.ok((select total from public.crear_pedido('[{"productId":"whey-2lb","qty":5}]', 'local', 'valido')) = 197, 'por mayor: 5 whey a $38 + repartidor local $7 = $197');
select pg_temp.ok((select customer_phone from public.orders order by id limit 1) = '0990000001', 'el pedido guarda nombre y teléfono del perfil');
reset role;
select pg_temp.ok(pg_temp.falla($q$select public.crear_pedido('[{"productId":"whey-2lb","qty":0}]', 'local', 'valido')$q$, :'A'::uuid), 'cantidad 0 rechazada');
select pg_temp.ok(pg_temp.falla($q$select public.crear_pedido('[{"productId":"whey-2lb","qty":100}]', 'local', 'valido')$q$, :'A'::uuid), 'cantidad 100 rechazada (máximo 99)');
select pg_temp.ok(pg_temp.falla($q$select public.crear_pedido('[{"productId":"no-existe","qty":1}]', 'local', 'valido')$q$, :'A'::uuid), 'producto inexistente rechazado');
select pg_temp.ok(pg_temp.falla($q$select public.crear_pedido('[{"productId":"whey-2lb","qty":1},{"productId":"whey-2lb","qty":1}]', 'local', 'valido')$q$, :'A'::uuid), 'producto repetido rechazado');
select pg_temp.ok(pg_temp.falla($q$select public.crear_pedido('[{"productId":"whey-2lb","qty":1}]', 'dron', 'valido')$q$, :'A'::uuid), 'envío inventado rechazado');
select pg_temp.ok(pg_temp.falla($q$select public.crear_pedido('[{"productId":"whey-2lb","qty":1}]', 'local', 'valido')$q$, null, 'anon'), 'sin sesión no se puede crear pedidos');

-- 4. Escritura directa prohibida
select pg_temp.ok(pg_temp.falla($q$insert into public.orders (items, subtotal, shipping, shipping_method, total) values ('[]', 0, 0, 'local', 0)$q$, :'A'::uuid), 'un cliente NO puede insertar pedidos directo (total $0)');
select pg_temp.ok(pg_temp.falla($q$update public.orders set total = 0$q$, :'A'::uuid), 'un cliente NO puede cambiar el total de un pedido');
select pg_temp.ok(pg_temp.falla($q$delete from public.orders$q$, :'A'::uuid), 'un cliente NO puede borrar pedidos');
select pg_temp.ok(pg_temp.falla($q$update public.orders set payment = 'verificado'$q$, :'D'::uuid), 'ni el dueño cambia el pago a mano');

-- 5. Visibilidad de pedidos
select pg_temp.ok(pg_temp.cuenta('select * from public.orders', :'A'::uuid) = 2, 'Ana ve sus 2 pedidos');
select pg_temp.ok(pg_temp.cuenta('select * from public.orders', :'B'::uuid) = 0, 'Beto NO ve los pedidos de Ana');
select pg_temp.ok(pg_temp.cuenta('select * from public.orders', :'D'::uuid) = 2, 'el dueño ve todos los pedidos');
select pg_temp.ok(pg_temp.falla('select * from public.orders', null, 'anon'), 'sin sesión no se ve ningún pedido');

-- 6. Pago simulado: solo el dueño del pedido
select pg_temp.ok(pg_temp.falla('select public.resolver_pago(1050)', :'B'::uuid), 'Beto NO puede verificar el pago de Ana');
select pg_temp.ok(not pg_temp.falla('select public.resolver_pago(1050)', :'A'::uuid), 'Ana verifica su propio pago (simulado)');
select pg_temp.ok((select payment from public.orders where id = 1050) = 'verificado' and (select verified_at from public.orders where id = 1050) is not null, 'el pedido queda verificado con fecha');
select pg_temp.ok(pg_temp.falla('select public.resolver_pago(1050)', :'A'::uuid), 'un pedido ya revisado no se revisa otra vez');

-- 7. Pago rechazado, reenvío y avisos
select set_config('request.jwt.claim.sub', :'A', false);
set local role authenticated;
select pg_temp.ok((select payment from public.resolver_pago((select id from public.crear_pedido('[{"productId":"creatina-300g","qty":1}]', 'servientrega', 'monto_distinto')))) = 'rechazado', 'monto distinto → pago rechazado, con aviso automático');
reset role;
select pg_temp.ok((select jsonb_array_length(notices) from public.orders where payment = 'rechazado') = 1, 'el rechazo deja 1 aviso automático');
select pg_temp.ok(pg_temp.falla($q$select public.avisar_cliente((select id from public.orders where payment = 'rechazado'), 'whatsapp')$q$, :'A'::uuid), 'un cliente NO puede enviar avisos como si fuera la tienda');
select pg_temp.ok(not pg_temp.falla($q$select public.avisar_cliente((select id from public.orders where payment = 'rechazado'), 'whatsapp')$q$, :'D'::uuid), 'el dueño sí avisa por WhatsApp');
select pg_temp.ok(pg_temp.falla($q$select public.avisar_cliente((select id from public.orders where payment = 'rechazado'), 'paloma')$q$, :'D'::uuid), 'canal inventado rechazado');
select pg_temp.ok(pg_temp.falla($q$select public.reenviar_comprobante((select id from public.orders where payment = 'rechazado'), 'valido')$q$, :'B'::uuid), 'Beto NO reenvía comprobantes de Ana');
select pg_temp.ok(not pg_temp.falla($q$select public.reenviar_comprobante((select id from public.orders where payment = 'rechazado'), 'valido')$q$, :'A'::uuid), 'Ana reenvía su comprobante');

-- 8. Demoras
select pg_temp.ok(pg_temp.falla('select public.reportar_demora(1050, true)', :'B'::uuid), 'Beto NO reporta demora en un pedido ajeno');
select pg_temp.ok(not pg_temp.falla('select public.reportar_demora(1050, true)', :'A'::uuid), 'Ana reporta demora en su pedido verificado');
select pg_temp.ok(pg_temp.falla('select public.reportar_demora(1050, true)', :'A'::uuid), 'no se puede reportar dos veces');
select pg_temp.ok(pg_temp.falla($q$select public.responder_demora(1050, 'bonificacion')$q$, :'A'::uuid), 'un cliente NO responde su propio reporte de demora');
select pg_temp.ok(not pg_temp.falla($q$select public.responder_demora(1050, 'bonificacion')$q$, :'D'::uuid), 'el dueño responde el reporte');
select pg_temp.ok((select delay_report -> 'resolution' ->> 'outcome' from public.orders where id = 1050) = 'bonificacion', 'la respuesta queda guardada');

-- 9. Preguntas sin responder
select set_config('request.jwt.claim.sub', :'A', false);
set local role authenticated;
select pg_temp.ok((select customer from public.crear_pregunta('¿Tienen sabor fresa?', 'sin_respuesta')) = 'Ana M.', 'la pregunta toma el nombre del perfil');
reset role;
select pg_temp.ok(pg_temp.falla($q$select public.crear_pregunta('', 'sin_respuesta')$q$, :'A'::uuid), 'pregunta vacía rechazada');
select pg_temp.ok(pg_temp.falla($q$select public.crear_pregunta(repeat('x', 301), 'sin_respuesta')$q$, :'A'::uuid), 'pregunta de más de 300 caracteres rechazada');
select pg_temp.ok(pg_temp.falla($q$insert into public.questions (text, reason) values ('hola', 'sin_respuesta')$q$, :'A'::uuid), 'no se insertan preguntas directo en la tabla');
select pg_temp.ok(pg_temp.cuenta('select * from public.questions', :'B'::uuid) = 0, 'Beto NO ve las preguntas de Ana');
select pg_temp.ok(pg_temp.cuenta('select * from public.questions', :'D'::uuid) = 1, 'el dueño ve las preguntas');
select pg_temp.ok(pg_temp.falla('select public.atender_pregunta(1)', :'A'::uuid), 'un cliente NO marca preguntas como atendidas');
select pg_temp.ok(not pg_temp.falla('select public.atender_pregunta(1)', :'D'::uuid), 'el dueño marca la pregunta como atendida');
select pg_temp.ok(pg_temp.falla('select public.atender_pregunta(1)', :'D'::uuid), 'no se atiende dos veces');
-- 10. Respuestas del dueño a las preguntas
select set_config('request.jwt.claim.sub', :'A', false);
set local role authenticated;
select pg_temp.ok((select count(*) from public.crear_pregunta('¿Hacen envíos a Quito?', 'sin_respuesta')) = 1, 'Ana hace otra pregunta');
reset role;
select pg_temp.ok(pg_temp.falla($q$select public.responder_pregunta((select max(id) from public.questions), 'Sí, enviamos a todo el país')$q$, :'A'::uuid), 'un cliente NO puede responder preguntas');
select pg_temp.ok(pg_temp.falla($q$select public.responder_pregunta((select max(id) from public.questions), 'Sí')$q$, :'B'::uuid), 'Beto NO puede responder preguntas');
select pg_temp.ok(pg_temp.falla($q$select public.responder_pregunta((select max(id) from public.questions), '   ')$q$, :'D'::uuid), 'respuesta vacía rechazada');
select pg_temp.ok(pg_temp.falla($q$select public.responder_pregunta((select max(id) from public.questions), repeat('x', 1001))$q$, :'D'::uuid), 'respuesta de más de 1000 caracteres rechazada');
select pg_temp.ok(not pg_temp.falla($q$select public.responder_pregunta((select max(id) from public.questions), 'Sí, enviamos a todo el país')$q$, :'D'::uuid), 'el dueño responde la pregunta');
select pg_temp.ok((select status from public.questions where id = (select max(id) from public.questions)) = 'atendida', 'la pregunta pasa a atendida');
select pg_temp.ok(pg_temp.falla($q$select public.responder_pregunta((select max(id) from public.questions), 'otra vez')$q$, :'D'::uuid), 'no se responde dos veces');
select pg_temp.ok(pg_temp.cuenta($q$select * from public.questions where answer is not null$q$, :'A'::uuid) = 1, 'Ana ve la respuesta del dueño a su pregunta');
select pg_temp.ok(pg_temp.cuenta($q$select * from public.questions where answer is not null$q$, :'B'::uuid) = 0, 'Beto NO ve respuestas ajenas');
select pg_temp.ok(pg_temp.falla($q$update public.questions set answer = 'inventada'$q$, :'A'::uuid), 'un cliente NO puede escribir respuestas directo en la tabla');
rollback;
\echo 'TODAS LAS PRUEBAS DE SEGURIDAD PASARON'
