# Distribución y ficha — SUPPLEFIT (Etapa 6)
**Enlace público de la app (PWA):** https://jdimitriou8.github.io/mobile-app-builder/
**Política de privacidad (URL público):** https://jdimitriou8.github.io/mobile-app-builder/privacidad
**Costo de publicación:** $0 (GitHub Pages + Supabase plan gratuito).

## Checklist de distribución PWA
- [x] Nombre, íconos 192/512, color de tema y manifest (`app/public/manifest.json`).
- [x] Exportada con `npx expo export --platform web` y publicada con `bash app/scripts/deploy-pages.sh`.
- [x] Política de privacidad como página de la app, con URL público.
- [x] Botón «Probar como cliente» y «Probar como dueño»: entran sin registro ni correo.
- [x] Sin llaves secretas en la app (solo la publishable, pública por diseño); escáner de secretos OK.
- [x] Pagos, verificación, guías y mapa simulados (regla 1).
- [ ] **Pendiente de ti:** probar la instalación en tu celular real (Android/iPhone, pasos abajo). Aquí solo pude probar en navegador de escritorio.
- No aplica (decisión del proyecto): Google Play / App Store; el APK es opcional y no se generó.

## Ficha (texto listo para copiar)
- **Nombre:** SUPPLEFIT
- **Descripción corta (≤80):** Pide tus suplementos, paga con comprobante y sigue tu pedido.  (63)
- **Descripción larga:** SUPPLEFIT es el prototipo de la tienda de suplementos deportivos de Guayaquil. Mira el catálogo, pregunta al asistente (generado por IA, simulado), haz tu pedido con Servientrega ($5) o repartidor local ($7), sube tu comprobante y sigue el estado de tu pedido. El dueño ve el flujo, el mapa y solo lo excepcional. Todos los datos de productos, pagos y envíos son de ejemplo.
- **Clasificación sugerida:** Compras · apta para mayores de 12 (menciona suplementos; incluye advertencias de uso).
- **Seguridad de datos:** con cuenta se guardan correo, nombre, teléfono, dirección y pedidos en Supabase; la demo no guarda nada en la nube. Detalle en la página de privacidad.
- **Íconos y capturas:** `docs/ficha/` (4 capturas 390×844 y gráfico 1024×500).

## Cómo instalarla en el celular
- **Android (Chrome):** abre el enlace → menú ⋮ → «Instalar app» / «Añadir a la pantalla de inicio».
- **iPhone (Safari):** abre el enlace → botón Compartir → «Añadir a pantalla de inicio».

## Expo Go (solo presentación del día 16)
- Guía completa y paso a paso: `docs/expo-go.md`. Publicación en la nube con EAS Update (plan gratuito, $0) mediante el flujo manual de GitHub «Publicar en Expo Go».
- Compatibilidad revisada: Expo SDK 58, solo librerías incluidas en Expo Go; la app se empaqueta para iPhone sin errores. Falta que el usuario la abra en su iPhone y confirme (ver límites en `docs/expo-go.md`).
- La **PWA sigue siendo la distribución principal y el respaldo**; no se modificó su publicación.

