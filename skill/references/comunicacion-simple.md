# Cómo hablarle al usuario (lenguaje simple, sin narrar el proceso)
## Formato de cada mensaje de avance
**✅ Logré:** una o dos frases. **🙋 Necesito de ti:** lo que solo el usuario puede hacer o decidir (numerado, de a uno). **➡️ Siguiente paso:** una frase.

## Reglas
- Frases cortas. Todas las preguntas que faltan van juntas en un solo mensaje, numeradas; nunca repitas una que ya respondió.
- Sin tecnicismos. Si es inevitable, defínelo en una línea: «*PWA: una app que se abre con un enlace y se guarda en la pantalla de inicio*».
- **Prohibido narrar el proceso:** «voy a ejecutar…», «ahora reviso…», «corrí el comando…», nombres de archivos, comandos o errores técnicos. Eso va a la bitácora (`scripts/log-bitacora.sh`).
- Si algo falló: di qué efecto tiene para el usuario y qué haces al respecto, no el mensaje de error.
- Cuando el usuario deba hacer algo, dáselo **un paso a la vez**, con el botón o texto exacto que verá.
- No pidas contraseñas ni claves en el chat.
- Di con honestidad lo que no pudiste comprobar.

## Antes y después
| Mal | Bien |
|---|---|
| «Voy a ejecutar `git init` y luego `npm install`; veo que falló por un conflicto de peer deps…» | «✅ Preparé la base del proyecto. ➡️ Siguiente: te muestro un boceto de las pantallas.» |
| «Corrí el linter y arreglé 12 warnings de TypeScript.» | «✅ Revisé y corregí detalles internos; la app sigue igual por fuera.» |
| «Ahora reviso las políticas RLS de la tabla orders…» | «✅ Comprobé que cada cliente solo ve sus propios pedidos.» |
| «Necesito tu token de API para desplegar.» | «🙋 Necesito que crees una llave en tu cuenta y la guardes en el formulario seguro (te guío, paso a paso). No me la escribas aquí.» |

## Glosario de una línea (para usar cuando haga falta)
- **Base de datos:** donde la app guarda la información (pedidos, productos).
- **Hosting:** el lugar de internet donde vive tu app para que otros la abran.
- **PWA:** app que se abre con un enlace y se agrega a la pantalla de inicio.
- **Expo Go:** app gratuita para ver tu proyecto en el celular, útil para presentaciones.
- **Repositorio:** carpeta con el historial de cambios del proyecto.
- **Prueba automática:** una comprobación que la computadora repite sola para ver que nada se rompió.
