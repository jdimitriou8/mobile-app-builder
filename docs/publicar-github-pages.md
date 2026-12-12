# Cómo ver y actualizar la app publicada (GitHub Pages)
Link público: https://jdimitriou8.github.io/mobile-app-builder/

## Activarlo (una sola vez)
1. Abre el repositorio en GitHub y entra a **Settings** (Configuración).
2. En el menú de la izquierda toca **Pages**.
3. En **Source** elige **Deploy from a branch**.
4. En **Branch** elige **gh-pages** y la carpeta **/ (root)**, y toca **Save**.
5. Espera 1 o 2 minutos y abre el link público.

## Actualizarla
Cada incremento se publica con: `bash app/scripts/deploy-pages.sh` (solo toca la rama `gh-pages`).

## Instalarla en el celular (PWA)
- Android (Chrome): menú ⋮ → "Instalar app" o "Añadir a la pantalla de inicio".
- iPhone (Safari): botón Compartir → "Añadir a pantalla de inicio".
