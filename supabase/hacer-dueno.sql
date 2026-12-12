-- Se ejecuta UNA VEZ, después de que el dueño creó su cuenta en la app.
-- Cambia el correo de ejemplo por el correo REAL con el que el dueño se registró.
update public.profiles
set rol = 'dueno'
where id = (select id from auth.users where email = 'CORREO_DEL_DUENO@ejemplo.com');
