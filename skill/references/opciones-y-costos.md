# Opciones y costos para decidir con el usuario
Presenta cada decisión así: **qué es** (1 línea), **opciones** con ventajas, **costo**, y **tu recomendación** según lo que el usuario dijo (tope de gasto, nivel técnico). Pregunta y espera que elija. Registra la decisión en la bitácora (tipo `DECISION`) y en la ficha. *Los precios cambian: confirma los vigentes en la web de cada servicio antes de comprometer dinero.*

## 1. Dónde guardar el proyecto y cómo versionarlo (Etapa 0)
| Opción | Para quién | Costo | Límites |
|---|---|---|---|
| **GitHub** | Quien quiere historial, respaldo en internet y compartir | Gratis (cuenta personal) | Necesita crear cuenta; se explica paso a paso |
| **Otra herramienta** (GitLab, Bitbucket…) | Quien ya la usa | Suele tener plan gratuito | Adaptar los pasos a esa herramienta |
| **Solo carpeta + zip fechado** | Quien no quiere cuentas ni aprender Git | Gratis | Sin historial fino ni respaldo en la nube (sugiere copiar el zip a un disco o Drive) |

## 2. Base de datos y cuentas de usuarios (Etapa 3)
| Opción | Cuándo | Costo |
|---|---|---|
| **Solo en el celular** (sin nube) | Demostración, un solo usuario | $0 |
| **Supabase** | Varias personas con cuenta, pedidos compartidos | Plan gratuito con límites; planes de pago si crece |
| **Firebase u otro** | Si el usuario ya lo conoce | Plan gratuito con límites |

## 3. Hosting (dónde vive la app web) (Etapa 3 o 6)
| Opción | Costo | Nota |
|---|---|---|
| **GitHub Pages** | Gratis | Sitios estáticos (la PWA); requiere GitHub |
| **Netlify / Vercel / Cloudflare Pages** | Plan gratuito | Arrastrar la carpeta o conectar el repositorio |
| **Dominio propio** | Pago anual (~US$10–15) | Opcional |

## 4. Tipo de distribución (Etapa 6)
| Opción | Qué es | Costo | Límites |
|---|---|---|---|
| **PWA** | Un enlace; se guarda en la pantalla de inicio | $0 | No está en las tiendas; en iPhone depende de Safari |
| **Expo Go** | Abrir el proyecto con una app gratuita de Expo | $0 (cuenta gratuita de Expo) | Solo para presentaciones/pruebas; la persona instala Expo Go (`references/expo-go-eas-update.md`) |
| **APK de Android** (instalable directo) | Archivo para instalar sin tienda | $0 con el plan gratuito de compilaciones (cola y límites) | Solo Android; avisos de seguridad al instalar |
| **Google Play** | Tienda de Android | Pago único (~US$25) | Cuenta de desarrollador, revisión y pruebas cerradas |
| **App Store** | Tienda de iPhone | Pago anual (~US$99) | Requiere cuenta de desarrollador y revisión |

## 5. Función inteligente (IA)
| Opción | Costo |
|---|---|
| **Simulada con reglas** (sin IA real) | $0 — recomendada para prototipos |
| **IA real mediante un servicio** | Pago por uso; siempre desde un servidor, con límites y aviso «Generado por IA» |
