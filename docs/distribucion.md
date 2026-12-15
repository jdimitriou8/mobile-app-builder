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

## Expo Go: versión final publicada (requisito del curso)
La **versión final de la app está publicada en Expo Go** (EAS Update, plan gratuito, $0) y es la que se presenta en clase. Proyecto Expo: SUPPLEFIT, canal `preview`, runtime 0.1.0, publicada desde el commit `54a87ba` con el flujo de GitHub «Publicar en Expo Go» (ejecución en verde). Evidencia: `bitacora/evidencias/90-expo-go-vista-dueno.jpg` (la app abierta en Expo Go en un iPhone).
- **Por qué la PWA para las pruebas:** para que los 9 testers probaran sin fricción. Con Expo Go cada tester necesita instalar Expo Go y tener acceso al proyecto de Expo; en iPhone fue un obstáculo real y varios compañeros no pudieron abrirla. La PWA corre en cualquier navegador con solo un enlace, es el mismo código y el mismo backend, así que las pruebas valen para la versión de Expo Go.
- **Qué se muestra en la presentación:** la app corriendo en Expo Go en el iPhone del autor. La PWA queda como respaldo.
- Guía completa y paso a paso: `docs/expo-go.md`. Compatibilidad: Expo SDK 58, solo librerías incluidas en Expo Go (sin development build).
