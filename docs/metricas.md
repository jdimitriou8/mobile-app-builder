# Métricas del proyecto (a 2026-12-12)
- **Costos reales:** $0 (GitHub Pages, Supabase gratuito, sin pasarelas ni APIs de pago).
- **Commits:** 39 en el repositorio (38 hechos por el agente, 1 inicial por el usuario).
- **Código de la app y SQL:** ≈14 000 líneas agregadas y ≈480 borradas en `app/` y `supabase/` (casi todo generado por el agente; el usuario no editó código a mano).
- **Pruebas:** 34 vitest + 63 comprobaciones de seguridad (RLS) + 31 de navegador; escáner de secretos OK.
- **Errores del agente anotados en la bitácora:** 23 entradas ERROR-AGENTE de 48 registros (incluye el commit con el escáner fallando y el botón que escondía errores).
- **Hallazgos del usuario al probar** (corrigieron cosas que las pruebas automáticas no vieron): datos de ejemplo que aparecían solos, quién reporta una demora, avisos que no desaparecían, botón sin respuesta, barra inferior ausente.
- **Pendiente de medir con compañeros:** puntaje SUS, defectos por gravedad (guía en `docs/guia-testers.md`) y horas invertidas por etapa (no se llevó cronómetro).
- **Pruebas con usuarios (2026-12-14):** 9 compañeros, SUS promedio **93.6** (rango 82.5–100; sobre 68 = por encima del promedio). Limitaciones: muestra pequeña y posible sesgo de cortesía. 9 hallazgos: 6 corregidos, 2 a Versión 2 y 1 cubierto por otros (ver `docs/hallazgos-testers.md`).

