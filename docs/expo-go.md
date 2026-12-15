# Abrir SUPPLEFIT en Expo Go (versión final, requisito del curso)
La app final está publicada en Expo Go y se presenta desde ahí. Los testers usaron la **PWA** (https://jdimitriou8.github.io/mobile-app-builder/) porque en iPhone Expo Go exige acceso al proyecto y era complicado para todos; es el mismo código. Todo **sin costo** (cuenta gratis de Expo + plan gratuito de EAS Update).

## 1. ¿Es compatible con Expo Go? (revisado)
- La app usa **Expo SDK 58** (React Native 0.88). Todas las librerías son de las que Expo Go ya trae (rutas, fuentes, almacenamiento, gráficos SVG, áreas seguras) más JavaScript puro de Supabase. **No usa módulos nativos propios**, así que no necesita «development build».
- Verificado aquí: la app se empaqueta para iPhone sin errores (`expo export --platform ios`).
- Cambios que hice para que funcione en el celular: se agregó `react-native-url-polyfill` (Supabase lo necesita en el celular), el teclado del celular oculta la barra de pestañas, y `expo-updates` + `eas.json` para publicar.
- **Diferencias que verás en Expo Go (no son fallas):** la barra de abajo es translúcida pero **sin desenfoque de vidrio** (eso solo existe en la web); lo demás se ve igual.
- **Punto a confirmar por ti:** Expo Go de la App Store solo abre proyectos de **su** SDK. Ábrelo en tu iPhone: si al cargar dice «Project is incompatible with this version of Expo Go», avísame con una captura y lo resolvemos (la alternativa es la PWA o subir/bajar el SDK).
- **Límite honesto:** no pude correrla en un iPhone real desde aquí; solo comprobé que se empaqueta. Prueba tú el flujo completo antes del día 16.

## 2. Preparación (una sola vez, todo desde el navegador; no se pegan contraseñas ni tokens en el chat)
1. Entra a **expo.dev** → **Sign up** (gratis). Verifica tu correo.
2. En expo.dev: **Projects** → **Create a project**. Nombre: `SUPPLEFIT`, slug: `supplefit`. Al crearlo, copia el **Project ID** (está en la página del proyecto; es un código con guiones; **no es secreto**).
3. Crea un token: **Account settings** (tu foto, arriba a la derecha) → **Access tokens** → **Create token** (nombre: `github`). Cópialo: **se muestra una sola vez** y es SECRETO.
4. En GitHub, abre tu repositorio `mobile-app-builder` → **Settings** → **Secrets and variables** → **Actions**:
   - Pestaña **Secrets** → **New repository secret** → Name: `EXPO_TOKEN` → Secret: pega el token → **Add secret**.
   - Pestaña **Variables** → **New repository variable** → Name: `EXPO_PROJECT_ID` → Value: pega el Project ID → **Add variable**.
5. Si GitHub muestra el botón «I understand my workflows, enable them» en la pestaña **Actions**, tócalo.

## 3. Publicar (cada vez que quieras actualizar el enlace)
1. En GitHub: pestaña **Actions** → **Publicar en Expo Go** (a la izquierda) → **Run workflow** → **Run workflow**.
2. Espera 3 a 5 minutos hasta ver ✅ verde. Si sale ❌, ábrelo y mándame una captura del paso en rojo.
3. El flujo hace solo, en este orden: pruebas automáticas → escáner de secretos → revisión de lo que se publica (`verificar-publicacion.mjs`) → publicar. **Si algo falla en la revisión de secretos, no se publica nada.**

## 4. Abrirla en Expo Go desde tu iPhone
1. Instala **Expo Go** desde la App Store (gratis) e inicia sesión con la misma cuenta de expo.dev.
2. Enlace fijo: `exp://u.expo.dev/TU_PROJECT_ID?channel-name=preview` (cambia TU_PROJECT_ID). Escríbelo en Safari en el iPhone o ábrelo desde una nota: pregunta si abrir en Expo Go.
3. Otra forma: en expo.dev → tu proyecto → **Updates** → la última publicación → te muestra un **código QR**; escanéalo con la cámara del iPhone y se abre en Expo Go.
4. Cuando me pases tu Project ID (no es secreto) te dejo el enlace y el QR listos en este documento.
5. Tras publicar una corrección, cierra y vuelve a abrir la app en Expo Go (a veces dos veces) para bajar la actualización.

## 5. Volver a publicar rápido después de corregir lo de los testers
- **Sin computadora de desarrollo (recomendado):** cuando yo suba las correcciones a GitHub, tú solo repites **Actions → Publicar en Expo Go → Run workflow**. La PWA se actualiza aparte con `bash app/scripts/deploy-pages.sh` (lo hago yo).
- **Si prefieres desde tu computadora:** en la carpeta `app`, una vez `npx eas-cli login` y `npx eas-cli init --id TU_PROJECT_ID`, y luego:
```bash
npm run publicar:expo-go
```
  (primero revisa que no haya llaves secretas y luego publica).

## 6. Lo que se publica y los secretos
- EAS Update sube solo el paquete de la app (JavaScript e imágenes) y `app.json`; **no** sube `supabase/`, ni la bitácora, ni archivos de configuración privados.
- Dentro del paquete solo está la URL y la clave **publishable** de Supabase (pública por diseño; la seguridad la ponen las reglas RLS). El revisor (`app/scripts/verificar-publicacion.mjs`) falla si encuentra una clave secreta, la de administrador, una contraseña de base de datos o un token; se probó metiendo una clave falsa a propósito y la detectó.
- El `EXPO_TOKEN` vive solo en los secretos de GitHub; nunca está en el código ni en el chat.

## 7. Plan B para el día 16
- Abre la **PWA** en el iPhone (ya instalada en la pantalla de inicio).
- O, desde tu computadora: `cd app && npx expo start --tunnel` y escanea el QR con Expo Go (la computadora debe estar encendida).
