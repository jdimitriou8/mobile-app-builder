// Después de exportar la web, agrega al HTML las etiquetas que la convierten en PWA
// (instalable en la pantalla de inicio). Se ejecuta con: npm run build:web
import { copyFileSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const DIST = new URL("../dist", import.meta.url).pathname;
// Carpeta donde vivirá la app en el hosting (ej.: /mobile-app-builder en GitHub Pages).
const BASE = (JSON.parse(readFileSync(new URL("../app.json", import.meta.url), "utf8")).expo.experiments?.baseUrl ?? "").replace(/\/$/, "");
// La página no se desplaza entera (en iPhone, con viewport-fit=cover, eso empujaba el encabezado bajo el reloj): solo se desplaza el contenido de cada pantalla.
const CSS = "<style>html,body{position:fixed;inset:0;width:100%;height:100%;overflow:hidden;overscroll-behavior:none;background:#171414}#root{position:absolute;left:0;right:0;top:0;height:var(--vvh,100%)}html{-webkit-text-size-adjust:100%}</style>";
const TAGS = [
  CSS,
  '<meta name="theme-color" content="#171414"/>',
  '<meta name="description" content="SUPPLEFIT: suplementos deportivos, pedidos con seguimiento y asistente."/>',
  `<link rel="manifest" href="${BASE}/manifest.json"/>`,
  `<link rel="apple-touch-icon" href="${BASE}/apple-touch-icon.png"/>`,
  '<meta name="apple-mobile-web-app-capable" content="yes"/>',
  '<meta name="mobile-web-app-capable" content="yes"/>',
  '<meta name="apple-mobile-web-app-title" content="SUPPLEFIT"/>',
  // Barra de estado translúcida: la app llena toda la pantalla y el contenido respeta las zonas seguras (env(safe-area-inset-*)).
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"/>',
].join("");

function walk(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

let count = 0;
for (const file of walk(DIST).filter((f) => f.endsWith(".html"))) {
  const html = readFileSync(file, "utf8");
  if (html.includes('rel="manifest"')) continue;
  // viewport-fit=cover: sin esto el iPhone no informa las zonas seguras (notch y barra de inicio) y todo queda pegado.
  const fixed = html.replace(/(<meta name="viewport" content="[^"]*?)"/, '$1, viewport-fit=cover"');
  writeFileSync(file, fixed.replace("</head>", `${TAGS}</head>`));
  count++;
}
// GitHub Pages: .nojekyll evita que ignore la carpeta _expo; 404.html = inicio, para que los enlaces directos funcionen.
writeFileSync(join(DIST, ".nojekyll"), "");
copyFileSync(join(DIST, "index.html"), join(DIST, "404.html"));
console.log(`PWA: etiquetas agregadas a ${count} páginas`);
