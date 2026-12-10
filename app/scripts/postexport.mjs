// Después de exportar la web, agrega al HTML las etiquetas que la convierten en PWA
// (instalable en la pantalla de inicio). Se ejecuta con: npm run build:web
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const DIST = new URL("../dist", import.meta.url).pathname;
const TAGS = [
  '<meta name="theme-color" content="#171414"/>',
  '<meta name="description" content="SUPPLEFIT: suplementos deportivos, pedidos con seguimiento y asistente."/>',
  '<link rel="manifest" href="/manifest.json"/>',
  '<link rel="apple-touch-icon" href="/apple-touch-icon.png"/>',
  '<meta name="apple-mobile-web-app-capable" content="yes"/>',
  '<meta name="mobile-web-app-capable" content="yes"/>',
  '<meta name="apple-mobile-web-app-title" content="SUPPLEFIT"/>',
  '<meta name="apple-mobile-web-app-status-bar-style" content="black"/>',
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
  writeFileSync(file, html.replace("</head>", `${TAGS}</head>`));
  count++;
}
console.log(`PWA: etiquetas agregadas a ${count} páginas`);
