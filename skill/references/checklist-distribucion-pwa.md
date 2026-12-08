# Checklist · Distribución como PWA (por defecto)
- [ ] `app.json`: nombre, ícono 512×512, `web.output: "single"`, `web.favicon`, color de tema.
- [ ] Manifest y service worker (Expo web o `vite-plugin-pwa` equivalente) para instalar en pantalla de inicio.
- [ ] `npx expo export --platform web` genera `dist/`.
- [ ] Hosting gratuito (Vercel / Netlify / GitHub Pages); variables de entorno configuradas en el hosting.
- [ ] URL pública probada en Android (Chrome → "Instalar app") y iPhone (Safari → "Agregar a inicio").
- [ ] Política de privacidad en URL pública (`assets/politica-privacidad-plantilla.md`).
- [ ] Ficha de tienda lista: descripción corta (≤80), larga, ícono, gráfico 1024×500, ≥2 capturas, clasificación, seguridad de datos.
- [ ] Enlace de prueba + `references/guia-testers.md` entregados a los testers.
**Opcional APK:** `eas build -p android --profile preview` genera un APK con enlace de descarga.
