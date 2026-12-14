-- SUPPLEFIT · Incremento 6: productos, pedidos y preguntas sin responder en la nube.
-- Se pega UNA VEZ en Supabase > SQL Editor y se ejecuta con "Run" (después de schema.sql).
--
-- Reglas de seguridad (RLS):
--  * products: cualquiera puede LEER el catálogo; nadie lo cambia desde la app.
--  * orders y questions: cada cliente solo LEE lo suyo; el dueño lee todo.
--  * Nadie escribe directo en las tablas: todo cambio pasa por funciones que revisan quién eres
--    (precios y totales los calcula la base de datos, no el celular del cliente).

-- ============ Productos ============
create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null check (category in ('Proteínas', 'Creatinas', 'Pre-entrenos', 'Aminoácidos', 'Vitaminas', 'Snacks')),
  emoji text not null,
  short_description text not null,
  presentation text not null,
  servings int not null,
  serving_size text not null,
  purpose text not null,
  audience text not null,
  nutrition jsonb not null,
  ingredients text not null,
  lactose text not null,
  allergens text not null,
  usage text not null,
  warning text,
  price numeric(10, 2) not null check (price > 0),
  wholesale_price numeric(10, 2) not null check (wholesale_price > 0),
  wholesale_min_qty int not null check (wholesale_min_qty > 0)
);
alter table public.products enable row level security;
drop policy if exists "catalogo publico" on public.products;
create policy "catalogo publico" on public.products for select to anon, authenticated using (true);
grant select on public.products to anon, authenticated;

-- ============ Pedidos ============
create table if not exists public.orders (
  id bigint generated always as identity (start with 1050) primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  customer text not null default '',
  customer_phone text not null default '',
  items jsonb not null,
  subtotal numeric(10, 2) not null,
  shipping numeric(10, 2) not null,
  shipping_method text not null check (shipping_method in ('servientrega', 'local')),
  total numeric(10, 2) not null,
  payment text not null default 'pendiente' check (payment in ('pendiente', 'verificado', 'rechazado')),
  demo_outcome text not null default 'valido' check (demo_outcome in ('valido', 'monto_distinto')),
  created_at timestamptz not null default now(),
  verified_at timestamptz,
  rejected_at timestamptz,
  notices jsonb not null default '[]'::jsonb,
  delay_report jsonb
);
create index if not exists orders_user_idx on public.orders (user_id, created_at desc);
alter table public.orders enable row level security;
drop policy if exists "ver pedidos propios o dueño" on public.orders;
create policy "ver pedidos propios o dueño" on public.orders
  for select to authenticated
  using (user_id = (select auth.uid()) or public.es_dueno());
grant select on public.orders to authenticated;

-- ============ Preguntas que el asistente no pudo responder ============
create table if not exists public.questions (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  customer text not null default '',
  phone text not null default '',
  text text not null check (char_length(text) between 1 and 300),
  reason text not null check (reason in ('sin_respuesta', 'pidio_contacto')),
  status text not null default 'pendiente' check (status in ('pendiente', 'atendida')),
  created_at timestamptz not null default now(),
  handled_at timestamptz,
  answer text check (answer is null or char_length(answer) between 1 and 1000)
);
-- (para bases que ya tenían la tabla de una versión anterior)
alter table public.questions add column if not exists answer text check (answer is null or char_length(answer) between 1 and 1000);
create index if not exists questions_user_idx on public.questions (user_id, created_at desc);
alter table public.questions enable row level security;
drop policy if exists "ver preguntas propias o dueño" on public.questions;
create policy "ver preguntas propias o dueño" on public.questions
  for select to authenticated
  using (user_id = (select auth.uid()) or public.es_dueno());
grant select on public.questions to authenticated;

-- ============ Funciones (la única forma de escribir) ============

-- Crea un pedido. El cliente solo manda producto y cantidad; precios, envío y total los calcula la base.
create or replace function public.crear_pedido(p_items jsonb, p_shipping text, p_outcome text)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  prof public.profiles;
  built jsonb;
  sub numeric(10, 2);
  ship numeric(10, 2);
  n_in int;
  n_ok int;
  res public.orders;
begin
  if uid is null then raise exception 'Debes entrar a tu cuenta.'; end if;
  if p_shipping not in ('servientrega', 'local') then raise exception 'Envío no válido.'; end if;
  if p_outcome not in ('valido', 'monto_distinto') then raise exception 'Resultado no válido.'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 20 then
    raise exception 'El pedido debe tener entre 1 y 20 productos.';
  end if;

  with raw as (
    select e ->> 'productId' as pid, (e ->> 'qty')::int as qty from jsonb_array_elements(p_items) e
  ), priced as (
    select p.id, p.name, p.emoji, r.qty,
           case when r.qty >= p.wholesale_min_qty then p.wholesale_price else p.price end as unit
    from raw r join public.products p on p.id = r.pid
    where r.qty between 1 and 99
  )
  select jsonb_agg(jsonb_build_object('productId', id, 'name', name, 'emoji', emoji, 'qty', qty, 'unitPrice', unit)),
         sum(unit * qty), count(*), (select count(distinct pid) from raw)
  into built, sub, n_ok, n_in
  from priced;

  if built is null or n_ok <> jsonb_array_length(p_items) or n_in <> jsonb_array_length(p_items) then
    raise exception 'Productos o cantidades no válidos.';
  end if;

  ship := case p_shipping when 'servientrega' then 5 else 7 end;
  select * into prof from public.profiles where id = uid;

  insert into public.orders (user_id, customer, customer_phone, items, subtotal, shipping, shipping_method, total, demo_outcome)
  values (uid, coalesce(nullif(prof.nombre, ''), 'Cliente'), coalesce(prof.telefono, ''), built, sub, ship, p_shipping, sub + ship, p_outcome)
  returning * into res;
  return res;
end;
$$;

-- Verificación de pago SIMULADA (en el prototipo no hay banco real): solo sobre un pedido propio y pendiente.
create or replace function public.resolver_pago(p_order_id bigint)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.orders;
begin
  select * into o from public.orders where id = p_order_id and user_id = (select auth.uid()) and payment = 'pendiente' for update;
  if not found then raise exception 'Pedido no encontrado o ya revisado.'; end if;
  if o.demo_outcome = 'valido' then
    update public.orders set payment = 'verificado', verified_at = now() where id = o.id returning * into o;
  else
    update public.orders
       set payment = 'rechazado', rejected_at = now(),
           notices = notices || jsonb_build_array(jsonb_build_object('at', now(), 'channel', 'app', 'auto', true, 'kind', 'pago'))
     where id = o.id returning * into o;
  end if;
  return o;
end;
$$;

-- El cliente sube un comprobante nuevo después de un rechazo (queda pendiente para volver a revisarse).
create or replace function public.reenviar_comprobante(p_order_id bigint, p_outcome text)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.orders;
begin
  if p_outcome not in ('valido', 'monto_distinto') then raise exception 'Resultado no válido.'; end if;
  update public.orders set payment = 'pendiente', demo_outcome = p_outcome
   where id = p_order_id and user_id = (select auth.uid()) and payment = 'rechazado'
   returning * into o;
  if not found then raise exception 'Pedido no encontrado o sin pago rechazado.'; end if;
  return o;
end;
$$;

-- El cliente reporta una demora (una sola vez por pedido, solo con pago verificado).
create or replace function public.reportar_demora(p_order_id bigint, p_simulated boolean)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.orders;
begin
  update public.orders
     set delay_report = jsonb_build_object('at', now(), 'simulated', coalesce(p_simulated, false))
   where id = p_order_id and user_id = (select auth.uid()) and payment = 'verificado' and delay_report is null
   returning * into o;
  if not found then raise exception 'No se puede reportar demora en este pedido.'; end if;
  return o;
end;
$$;

-- SOLO EL DUEÑO: responde a un reporte de demora.
create or replace function public.responder_demora(p_order_id bigint, p_outcome text)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.orders;
begin
  if not public.es_dueno() then raise exception 'Solo el dueño puede hacer esto.'; end if;
  if p_outcome not in ('bonificacion', 'sin_demora') then raise exception 'Resultado no válido.'; end if;
  update public.orders
     set delay_report = delay_report || jsonb_build_object('resolution', jsonb_build_object('at', now(), 'outcome', p_outcome))
   where id = p_order_id and delay_report is not null and not (delay_report ? 'resolution')
   returning * into o;
  if not found then raise exception 'No hay un reporte de demora pendiente.'; end if;
  return o;
end;
$$;

-- SOLO EL DUEÑO: avisa al cliente de un pago rechazado por otro canal.
create or replace function public.avisar_cliente(p_order_id bigint, p_channel text)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  o public.orders;
begin
  if not public.es_dueno() then raise exception 'Solo el dueño puede hacer esto.'; end if;
  if p_channel not in ('app', 'correo', 'whatsapp') then raise exception 'Canal no válido.'; end if;
  update public.orders
     set notices = notices || jsonb_build_array(jsonb_build_object('at', now(), 'channel', p_channel, 'auto', false, 'kind', 'pago'))
   where id = p_order_id and payment = 'rechazado'
   returning * into o;
  if not found then raise exception 'El pedido no tiene un pago rechazado.'; end if;
  return o;
end;
$$;

-- Guarda una pregunta que el asistente no supo responder (nombre y teléfono salen del perfil de quien pregunta).
create or replace function public.crear_pregunta(p_text text, p_reason text)
returns public.questions
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  prof public.profiles;
  res public.questions;
begin
  if uid is null then raise exception 'Debes entrar a tu cuenta.'; end if;
  if p_reason not in ('sin_respuesta', 'pidio_contacto') then raise exception 'Motivo no válido.'; end if;
  if char_length(coalesce(p_text, '')) not between 1 and 300 then raise exception 'La pregunta debe tener entre 1 y 300 caracteres.'; end if;
  if (select count(*) from public.questions where user_id = uid and status = 'pendiente') >= 50 then
    raise exception 'Tienes demasiadas preguntas pendientes.';
  end if;
  select * into prof from public.profiles where id = uid;
  insert into public.questions (user_id, customer, phone, text, reason)
  values (uid, coalesce(nullif(prof.nombre, ''), 'Cliente'), coalesce(prof.telefono, ''), p_text, p_reason)
  returning * into res;
  return res;
end;
$$;

-- SOLO EL DUEÑO: marca una pregunta como atendida.
create or replace function public.atender_pregunta(p_id bigint)
returns public.questions
language plpgsql
security definer
set search_path = ''
as $$
declare
  res public.questions;
begin
  if not public.es_dueno() then raise exception 'Solo el dueño puede hacer esto.'; end if;
  update public.questions set status = 'atendida', handled_at = now() where id = p_id and status = 'pendiente' returning * into res;
  if not found then raise exception 'Pregunta no encontrada o ya atendida.'; end if;
  return res;
end;
$$;

-- SOLO EL DUEÑO: responde a una pregunta. La pregunta pasa a "atendida" y el cliente (y solo él) ve la respuesta.
create or replace function public.responder_pregunta(p_id bigint, p_answer text)
returns public.questions
language plpgsql
security definer
set search_path = ''
as $$
declare
  res public.questions;
  txt text := btrim(coalesce(p_answer, ''));
begin
  if not public.es_dueno() then raise exception 'Solo el dueño puede hacer esto.'; end if;
  if char_length(txt) not between 1 and 1000 then raise exception 'La respuesta debe tener entre 1 y 1000 caracteres.'; end if;
  update public.questions set status = 'atendida', handled_at = now(), answer = txt where id = p_id and status = 'pendiente' returning * into res;
  if not found then raise exception 'Pregunta no encontrada o ya atendida.'; end if;
  return res;
end;
$$;

-- Solo quien tiene sesión iniciada puede llamar a estas funciones.
revoke execute on function public.crear_pedido(jsonb, text, text) from public, anon;
revoke execute on function public.resolver_pago(bigint) from public, anon;
revoke execute on function public.reenviar_comprobante(bigint, text) from public, anon;
revoke execute on function public.reportar_demora(bigint, boolean) from public, anon;
revoke execute on function public.responder_demora(bigint, text) from public, anon;
revoke execute on function public.avisar_cliente(bigint, text) from public, anon;
revoke execute on function public.crear_pregunta(text, text) from public, anon;
revoke execute on function public.atender_pregunta(bigint) from public, anon;
revoke execute on function public.responder_pregunta(bigint, text) from public, anon;
grant execute on function public.crear_pedido(jsonb, text, text) to authenticated;
grant execute on function public.resolver_pago(bigint) to authenticated;
grant execute on function public.reenviar_comprobante(bigint, text) to authenticated;
grant execute on function public.reportar_demora(bigint, boolean) to authenticated;
grant execute on function public.responder_demora(bigint, text) to authenticated;
grant execute on function public.avisar_cliente(bigint, text) to authenticated;
grant execute on function public.crear_pregunta(text, text) to authenticated;
grant execute on function public.atender_pregunta(bigint) to authenticated;
grant execute on function public.responder_pregunta(bigint, text) to authenticated;

-- ============ Productos de ejemplo (datos FICTICIOS; reemplazar con los de las etiquetas reales) ============
insert into public.products (id, name, category, emoji, short_description, presentation, servings, serving_size, purpose, audience, nutrition, ingredients, lactose, allergens, usage, warning, price, wholesale_price, wholesale_min_qty) values
('whey-2lb', 'Whey Protein 2lb', 'Proteínas', '🥛', 'Para ganar masa muscular sin subir de peso de más.', '2 lb (907 g)', 29, '1 scoop (31 g)', 'Aporta proteína de rápida absorción para ayudar a recuperar y construir músculo después de entrenar.', 'Personas que entrenan con pesas y quieren ganar músculo sin subir de peso de más: aporta pocas calorías y poca grasa por porción.', '{"calories":120,"protein":24,"carbs":3,"sugar":2,"fat":1.5}'::jsonb, 'Concentrado de proteína de suero de leche, cacao, saborizante natural, lecitina de soya, edulcorante (sucralosa).', 'Contiene lactosa (en cantidad reducida).', 'Contiene leche y soya.', 'Mezcla 1 scoop con 250 ml de agua o leche. Tómalo después de entrenar o entre comidas.', null, 42, 38, 5),
('isolate-2lb', 'Proteína Isolate 2lb', 'Proteínas', '💪', 'Para definir: alta en proteína, casi sin azúcar ni grasa.', '2 lb (907 g)', 29, '1 scoop (31 g)', 'Proteína aislada, más pura que la concentrada: da más proteína por porción con muy poca grasa y azúcar.', 'Personas en etapa de definición o que cuidan las calorías, y quienes digieren mal la lactosa.', '{"calories":110,"protein":27,"carbs":1,"sugar":0,"fat":0.5}'::jsonb, 'Aislado de proteína de suero de leche, saborizante natural, lecitina de girasol, estevia.', 'Muy bajo en lactosa (es un aislado de suero), pero no es libre de lactosa.', 'Contiene leche.', 'Mezcla 1 scoop con 250 ml de agua. Tómalo después de entrenar o como snack de proteína.', null, 55, 50, 5),
('mass-gainer-5lb', 'Mass Gainer 5lb', 'Proteínas', '🍌', 'Para quienes les cuesta subir de peso: muchas calorías y carbohidratos.', '5 lb (2268 g)', 16, '2 scoops (142 g)', 'Mezcla alta en calorías, carbohidratos y proteína para ayudar a subir de peso y tener energía.', 'Personas delgadas que les cuesta subir de peso y necesitan sumar calorías. No es para definir ni para bajar de peso.', '{"calories":620,"protein":30,"carbs":110,"sugar":14,"fat":6}'::jsonb, 'Maltodextrina, concentrado de proteína de suero de leche, avena, cacao, aceite de girasol en polvo, saborizante natural.', 'Contiene lactosa.', 'Contiene leche. Puede contener trazas de gluten (avena).', 'Mezcla 2 scoops con 400 ml de leche o agua. Tómalo entre comidas o después de entrenar.', null, 48, 44, 5),
('creatina-300g', 'Creatina Monohidrato 300g', 'Creatinas', '⚡', 'Para ganar fuerza y rendimiento en pesas. Sin sabor.', '300 g', 60, '1 cucharada (5 g)', 'Ayuda a mejorar la fuerza y el rendimiento en ejercicios cortos e intensos, como las pesas.', 'Personas que entrenan con pesas o deportes de fuerza. Se toma todos los días, también los de descanso.', '{"calories":0,"protein":0,"carbs":0,"sugar":0,"fat":0}'::jsonb, 'Creatina monohidrato (100 %).', 'Sin lactosa.', 'No contiene alérgenos declarados.', 'Mezcla 1 cucharada (5 g) con agua o tu batido una vez al día. Toma suficiente agua durante el día.', null, 24, 21, 5),
('pre-explosivo', 'Pre-entreno Explosivo', 'Pre-entrenos', '🔥', 'Para entrenar con más energía y enfoque. Lleva cafeína.', '300 g', 30, '1 scoop (10 g)', 'Fórmula con cafeína para tener más energía y concentración durante el entrenamiento.', 'Adultos que entrenan y toleran la cafeína. Útil para entrenar en la mañana o en la tarde.', '{"calories":15,"protein":0,"carbs":3,"sugar":0,"fat":0,"caffeineMg":200}'::jsonb, 'Citrulina malato, beta-alanina, cafeína anhidra, taurina, saborizantes, colorante, sucralosa.', 'Sin lactosa.', 'No contiene alérgenos declarados.', 'Mezcla 1 scoop con 250 ml de agua, 20 a 30 minutos antes de entrenar. Empieza con media porción para probar tu tolerancia.', 'Contiene 200 mg de cafeína por porción. No apto para menores de 18 años, embarazadas, personas con problemas del corazón o presión alta. Evítalo después de las 4 pm.', 30, 27, 5),
('bcaa-300g', 'BCAA 2:1:1 300g', 'Aminoácidos', '🧪', 'Aminoácidos para recuperar mejor después de entrenar.', '300 g', 30, '1 scoop (10 g)', 'Aporta aminoácidos ramificados (leucina, isoleucina y valina) para apoyar la recuperación muscular.', 'Personas que entrenan seguido y quieren apoyar su recuperación, sobre todo si entrenan en ayunas.', '{"calories":20,"protein":5,"carbs":0,"sugar":0,"fat":0}'::jsonb, 'L-leucina, L-isoleucina, L-valina, ácido cítrico, saborizante natural, estevia.', 'Sin lactosa.', 'No contiene alérgenos declarados.', 'Mezcla 1 scoop con 300 ml de agua, antes o durante el entrenamiento.', null, 28, 25, 5),
('glutamina-300g', 'Glutamina 300g', 'Aminoácidos', '💧', 'Para apoyar la recuperación en entrenamientos exigentes. Sin sabor.', '300 g', 60, '1 cucharada (5 g)', 'Aminoácido que ayuda a la recuperación muscular después de entrenamientos intensos.', 'Personas que entrenan fuerte varias veces por semana.', '{"calories":20,"protein":5,"carbs":0,"sugar":0,"fat":0}'::jsonb, 'L-glutamina (100 %).', 'Sin lactosa.', 'No contiene alérgenos declarados.', 'Mezcla 1 cucharada (5 g) con agua o tu batido, una vez al día.', null, 26, 23, 5),
('multivitaminico-60', 'Multivitamínico 60 cápsulas', 'Vitaminas', '💊', 'Vitaminas y minerales para el día a día.', '60 cápsulas', 60, '1 cápsula', 'Combina vitaminas y minerales para complementar la alimentación diaria.', 'Adultos con alimentación irregular o con mucha actividad física.', '{"calories":0,"protein":0,"carbs":0,"sugar":0,"fat":0}'::jsonb, 'Vitaminas A, C, D, E y del complejo B; zinc, magnesio, hierro, celulosa, cápsula vegetal.', 'Sin lactosa.', 'No contiene alérgenos declarados.', 'Toma 1 cápsula al día con una comida y un vaso de agua.', 'No excedas la dosis indicada. No sustituye una alimentación variada.', 22, 19, 5),
('omega3-90', 'Omega 3 90 cápsulas', 'Vitaminas', '🐟', 'Aceite de pescado para complementar tu alimentación.', '90 cápsulas', 45, '2 cápsulas', 'Aporta ácidos grasos omega 3 (EPA y DHA) para complementar la dieta.', 'Adultos que comen poco pescado y quieren complementar su alimentación.', '{"calories":20,"protein":0,"carbs":0,"sugar":0,"fat":2}'::jsonb, 'Aceite de pescado concentrado, gelatina, glicerina, vitamina E.', 'Sin lactosa.', 'Contiene pescado.', 'Toma 2 cápsulas al día con una comida.', 'Contiene pescado. Si tomas anticoagulantes, consulta a tu médico antes de usarlo.', 25, 22, 5),
('barras-proteina-12', 'Barras de proteína (caja de 12)', 'Snacks', '🍫', 'Snack con proteína para llevar a donde vayas.', '12 barras (60 g c/u)', 12, '1 barra (60 g)', 'Snack práctico con proteína para entre comidas o después de entrenar.', 'Personas que necesitan algo rápido con proteína cuando no pueden preparar un batido.', '{"calories":210,"protein":20,"carbs":22,"sugar":6,"fat":7}'::jsonb, 'Proteína de suero de leche, avena, almendras, jarabe de agave, cacao, aceite de girasol.', 'Contiene lactosa (en cantidad reducida).', 'Contiene leche, almendras y trazas de gluten (avena).', 'Una barra entre comidas o después de entrenar.', null, 34, 30, 5)
on conflict (id) do update set name = excluded.name, category = excluded.category, emoji = excluded.emoji, short_description = excluded.short_description, presentation = excluded.presentation, servings = excluded.servings, serving_size = excluded.serving_size, purpose = excluded.purpose, audience = excluded.audience, nutrition = excluded.nutrition, ingredients = excluded.ingredients, lactose = excluded.lactose, allergens = excluded.allergens, usage = excluded.usage, warning = excluded.warning, price = excluded.price, wholesale_price = excluded.wholesale_price, wholesale_min_qty = excluded.wholesale_min_qty;

-- Le avisa a la API que hay funciones o columnas nuevas.
notify pgrst, 'reload schema';
