# Bitácora de uso de IA
Registro cronológico: qué se pidió al agente, qué produjo y qué se corrigió.
Tipos: `PROMPT` (instrucción), `DECISION`, `ERROR-AGENTE` (el agente se equivocó), `CORRECCION`.

| # | Fecha | Etapa | Tipo | Prompt / acción | Resultado del agente | Qué se corrigió y cómo se detectó |
|---|-------|-------|------|-----------------|----------------------|-----------------------------------|
| 1 | 2026-12-07 | 0-Inicio | PROMPT | Adjunté el enunciado del proyecto (docx) y pedí ayuda para cumplirlo paso a paso | El agente leyó el enunciado y propuso un plan con calendario y preguntas | - |
| 2 | 2026-12-07 | 0-Inicio | DECISION | Profesor indicó no publicar en Google Play ni App Store; pidió que la gente pueda probar la app | Se decide distribuir como PWA (Expo exportado a web); APK/tiendas quedan como opción documentada en el skill | - |
| 3 | 2026-12-07 | 0-Inicio | ERROR-AGENTE | El agente pidió al estudiante información del negocio (productos, precios, logo, perfiles) | Pidió datos que debe recolectar el propio skill mediante entrevista | El estudiante lo detectó: el skill debe ser general y hacer las preguntas. Se rediseñó el flujo: el agente construye el skill sin datos del negocio y luego lo ejecuta como usuario de prueba (caso Suplefit) |
| 4 | 2026-12-07 | 0-Inicio | PROMPT | Construcción del skill v1: SKILL.md con 6 etapas, references/, scripts/ y assets/ | Se generó skill/ con 9 referencias, 3 scripts y 3 plantillas; validate-skill.py y scan-secrets.sh pasan | Se corrigió una errata en la entrevista (vendera→venderá) al revisar |
