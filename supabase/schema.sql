-- SUPPLEFIT · Incremento 5: cuentas y roles.
-- Se pega UNA VEZ en Supabase > SQL Editor y se ejecuta con "Run".
-- Crea la tabla de perfiles (un perfil por cuenta) con reglas de seguridad (RLS).

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null default '' check (char_length(nombre) <= 80),
  telefono text not null default '' check (char_length(telefono) <= 20),
  direccion text not null default '' check (char_length(direccion) <= 200),
  rol text not null default 'cliente' check (rol in ('cliente', 'dueno')),
  creado_en timestamptz not null default now()
);

-- Seguridad: nadie ve ni toca filas ajenas.
alter table public.profiles enable row level security;

-- ¿La persona que pregunta es el dueño? (se salta las reglas solo para consultar el rol)
create or replace function public.es_dueno()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.rol = 'dueno'
  );
$$;
revoke execute on function public.es_dueno() from public, anon;
grant execute on function public.es_dueno() to authenticated;

drop policy if exists "ver perfil propio o dueño" on public.profiles;
create policy "ver perfil propio o dueño" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or public.es_dueno());

drop policy if exists "editar perfil propio" on public.profiles;
create policy "editar perfil propio" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Permisos de la API (en este proyecto no se dan solos): leer, y editar SOLO nombre, teléfono y dirección.
-- Nadie puede cambiarse el rol a sí mismo desde la app.
grant usage on schema public to authenticated;
grant select on public.profiles to authenticated;
grant update (nombre, telefono, direccion) on public.profiles to authenticated;

-- Al crearse una cuenta se crea su perfil automáticamente, siempre como "cliente".
create or replace function public.crear_perfil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nombre)
  values (new.id, coalesce(left(new.raw_user_meta_data ->> 'nombre', 80), ''));
  return new;
end;
$$;
revoke execute on function public.crear_perfil() from public, anon, authenticated;

drop trigger if exists al_crear_usuario on auth.users;
create trigger al_crear_usuario
  after insert on auth.users
  for each row execute function public.crear_perfil();
