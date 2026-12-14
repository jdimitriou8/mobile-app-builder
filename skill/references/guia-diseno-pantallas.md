# Guía · Arquitectura y diseño
1. **Mapa de pantallas**: lista pantallas (≥4), qué historias cubre cada una y cómo se navega (tabs, stack). Dibuja un diagrama simple.
2. **Wireframes**: una caja por pantalla, con los elementos principales y botones. Pueden ser HTML simple, SVG o bocetos fotografiados.
3. **Modelo de datos**: tablas, campos, tipos, relaciones. Marca cuáles contienen datos personales.
4. **Seguridad de datos**: cada usuario solo ve sus propios datos (si el usuario eligió Supabase: activar RLS y probarlo).
5. **Servicios**: autenticación, base de datos, almacenamiento, función inteligente (en un servidor), hosting. **Cada uno se decide con el usuario** mostrando costos (`references/opciones-y-costos.md`); si no necesita nube, la app puede guardar todo en el celular.
6. **Mobile-first y accesibilidad**: botones ≥44px, contraste legible, textos en el idioma del usuario.
7. **Estados**: cargando, vacío, error, sin conexión.
