# Guardar en la nube (Supabase) — pasos para la persona dueña del proyecto
Ya hecho: cuenta, proyecto, `supabase/schema.sql` (perfiles y roles).

## Paso 1 — Crear las tablas de pedidos, productos y preguntas
1. Abre `supabase/nube.sql` en GitHub y toca **Copy raw file**.
2. En Supabase: tu proyecto → **SQL Editor** → **New query** → pega todo → **Run**. Debe decir "Success. No rows returned".
3. Comprueba en **Table Editor**: deben aparecer `products` (con 5 filas), `orders` y `questions`.
Se ejecuta una sola vez (si lo ejecutas de nuevo no pasa nada malo: actualiza los productos).

## Paso 2 — Probar con dos cuentas
1. Con tu cuenta de dueño entra a la app: deberías ver el Flujo vacío ("Aún no hay pedidos de clientes").
2. Crea una cuenta de cliente con otro correo (en otro navegador o ventana privada), agrega tu teléfono en **Mi perfil**, haz un pedido y pregúntale algo raro al asistente.
3. Vuelve a la cuenta de dueño: el pedido y la pregunta aparecen (se actualiza solo cada ~8 segundos).

## Paso 3 — Incremento 7: respuestas a las preguntas (hay que ejecutar 1 SQL nuevo)
1. Abre `supabase/respuestas.sql` en GitHub y toca **Copy raw file**.
2. En Supabase: **SQL Editor** → **New query** → pega → **Run**.
3. Debe terminar con "Success" y mostrar 3 filas al final (la columna `answer` y las funciones `responder_pregunta` y `atender_pregunta`).
4. Es seguro repetirlo: no borra nada.

## Paso 4 — Incremento 8: 5 productos de ejemplo más (hay que ejecutar 1 SQL nuevo)
1. Abre `supabase/productos-extra.sql` en GitHub y toca **Copy raw file**.
2. En Supabase: **SQL Editor** → **New query** → pega → **Run**.
3. Debe decir "Success" y mostrar al final `productos = 10`.
4. Es seguro repetirlo: no borra nada y no duplica productos.
5. Abre la app con tu cuenta real y recarga: el Catálogo debe mostrar 10 productos y los botones de categoría nuevos (Aminoácidos, Vitaminas, Snacks).
