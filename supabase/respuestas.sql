-- SUPPLEFIT · Incremento 7: respuestas del dueño a las preguntas de los clientes.
-- Es seguro ejecutarlo más de una vez. Solo agrega lo nuevo; no borra nada.

-- 1) Columna donde se guarda la respuesta del dueño.
alter table public.questions
  add column if not exists answer text check (answer is null or char_length(answer) between 1 and 1000);

-- 2) Función SOLO PARA EL DUEÑO: guarda la respuesta y pasa la pregunta a "atendida".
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

-- 3) Permisos: solo personas con sesión iniciada pueden llamarla (y la función misma revisa que sea el dueño).
revoke execute on function public.responder_pregunta(bigint, text) from public, anon;
grant execute on function public.responder_pregunta(bigint, text) to authenticated;

-- 4) Reglas de lectura: ya existen (cada cliente ve solo SUS preguntas y respuestas; el dueño ve todas).
--    Nadie puede escribir la respuesta directamente en la tabla: solo por la función de arriba.

-- 5) Le avisa a la API que hay una función y una columna nuevas.
notify pgrst, 'reload schema';

-- 6) Revisión: debe mostrar una fila con "answer" y otra con "responder_pregunta".
select 'columna' as tipo, column_name as nombre from information_schema.columns where table_schema = 'public' and table_name = 'questions' and column_name = 'answer'
union all
select 'funcion', routine_name from information_schema.routines where routine_schema = 'public' and routine_name in ('responder_pregunta', 'atender_pregunta');
