# Convenciones de código
- TypeScript, expo-router, un archivo por pantalla en `app/(tabs)/` o `app/`.
- Componentes reutilizables en `components/`, acceso a datos en `lib/` (nunca llamadas a la base dentro de la UI).
- Nombres en inglés para código, textos de interfaz en el idioma del usuario.
- Variables de entorno públicas con prefijo `EXPO_PUBLIC_` (solo URL y clave *anon*). Nunca claves de servicio ni de IA.
- Un guardado de versión por incremento con el método que eligió el usuario (si usa Git: mensajes `feat:`, `fix:`, `docs:`, `test:`; si usa carpeta: `scripts/respaldo-zip.sh`).
- Manejar siempre estados de carga y error. Validar entradas del usuario.
- Antes de aceptar código del agente: léelo, ejecútalo y confirma que cumple los criterios de la historia.
