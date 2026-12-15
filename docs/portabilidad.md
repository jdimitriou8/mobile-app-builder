# Prueba de portabilidad de la skill (v2.0)
Dos compañeras ajenas al proyecto instalaron `dist/mobile-app-builder.zip` en su propio Claude (Configuración → Capacidades → Skills) y la usaron para crear una app mínima, sin ayuda del autor. Fecha: 14–15 de diciembre de 2026. Cada una es "Evaluadora A" o "B" (nombres en el documento privado del aula virtual).

## Observaciones
| # | Evaluadora | Observación | Tipo |
|---|---|---|---|
| P1 | A | Con "hazme una app para mi negocio" la skill hace una serie de preguntas; al responderlas hace más, y estas segundas son en parte **redundantes**. | Mejora (gravedad 2) |
| P2 | A | Cuando dijo que necesitaba la app "para ahora" y que era un prototipo, la skill **se ejecutó con efectividad**. | Positivo |
| P3 | A | La skill **no supuso cosas**: preguntó la información antes de presentar el resultado. | Positivo |
| P4 | B | Fácil de usar, no se hizo complicado ni tedioso responder. Se adaptó a lo desarrollado que tenía su idea y a que quería un prototipo. | Positivo |
| P5 | B | Ante preguntas sobre precios y rentabilidad, identificó puntos débiles de la idea y la cuestionó en lo que faltaba definir. | Positivo |
| P6 | B | Antes de construir el prototipo presentó el caso de negocio completo para revisarlo y confirmarlo. | Positivo |
| P7 | B | Recomendación: revisar qué tan permisiva o estricta es la skill cuando la persona dice "ya lo tengo definido" pero no da datos concretos; podría hacer una pregunta extra para validar lo más importante, sin alargar el proceso. | Mejora (gravedad 2) |

## Resultado
- La skill funcionó fuera del equipo que la creó, sin ayuda, y no inventó información.
- Mejoras que salen de la prueba (skill v2.1): (1) no repetir preguntas ya respondidas y juntar las preguntas en una sola tanda (P1); (2) si la persona dice "ya lo tengo definido" sin datos concretos, hacer **una** pregunta de validación por cada aspecto clave (precio, público, qué vende) antes de darlo por definido (P7).
