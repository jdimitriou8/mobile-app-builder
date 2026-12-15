# Métricas del proyecto (a 2026-12-12)
- **Costos reales:** $0 (GitHub Pages, Supabase gratuito, sin pasarelas ni APIs de pago).
- **Commits:** 39 en el repositorio (38 hechos por el agente, 1 inicial por el usuario).
- **Código de la app y SQL:** ≈14 000 líneas agregadas y ≈480 borradas en `app/` y `supabase/` (casi todo generado por el agente; el usuario no editó código a mano).
- **Pruebas:** 34 vitest + 63 comprobaciones de seguridad (RLS) + 31 de navegador; escáner de secretos OK.
- **Errores del agente anotados en la bitácora:** 23 entradas ERROR-AGENTE de 48 registros (incluye el commit con el escáner fallando y el botón que escondía errores).
- **Hallazgos del usuario al probar** (corrigieron cosas que las pruebas automáticas no vieron): datos de ejemplo que aparecían solos, quién reporta una demora, avisos que no desaparecían, botón sin respuesta, barra inferior ausente.
- **Tiempo invertido (declarado por el estudiante):** unas 6 horas al día durante 4 días, en intervalos ≈ **24 horas**. No se llevó cronómetro por etapa, así que no hay horas por etapa.
- **Código generado vs. corregido a mano:** ≈100 % generado por el agente; el estudiante no editó código a mano. Las correcciones las hizo el agente a partir de lo que el estudiante o los testers observaron.
- **Pruebas con usuarios (2026-12-14):** 9 compañeros, SUS promedio **93.6** (rango 82.5–100; sobre 68 = por encima del promedio). Limitaciones: muestra pequeña y posible sesgo de cortesía. 9 hallazgos: 6 corregidos, 2 a Versión 2 y 1 cubierto por otros (ver `docs/hallazgos-testers.md`).

- **Prueba de portabilidad (2026-12-14/15):** 2 compañeras instalaron la skill v2 con el zip y la usaron sin ayuda (ver `docs/portabilidad.md`).
