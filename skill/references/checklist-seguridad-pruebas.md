# Checklist · Pruebas y seguridad
**Pruebas (mín. 5 automatizadas o plan manual ejecutado)**
- [ ] Lógica clave (carrito, totales, validaciones) con pruebas unitarias.
- [ ] Un flujo principal completo.
- [ ] Caso límite: datos vacíos, texto largo, sin conexión.
- [ ] Función inteligente: respuesta válida y manejo de fallo.
**Seguridad**
- [ ] `scripts/scan-secrets.sh` sin hallazgos.
- [ ] Ninguna clave de IA o de servicio en el código de la app ni en el repo.
- [ ] RLS activado en todas las tablas con datos de usuario.
- [ ] Permisos mínimos (solo los que usa la app).
- [ ] Datos personales: solo los necesarios; política de privacidad publicada.
- [ ] Límites de uso y `max_tokens` en la función inteligente.
- [ ] Contenido de IA rotulado.
Registra resultados reales en `docs/pruebas.md`.
