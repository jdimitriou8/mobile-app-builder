// Genera ilustraciones de EJEMPLO (no son fotos reales) de cada producto: envases dibujados con colores de la marca.
// Uso: NODE_PATH=$(npm root -g) node scripts/crear-ilustraciones.js  (genera PNG; luego se convierten a JPG de ~40 KB con Pillow). Si tienes fotos reales, reemplaza los .jpg de assets/productos/ con el mismo nombre.
const { chromium } = require("playwright");
const OUT = __dirname + "/../assets/productos/";
const R = "#a8403c", INK = "#171414", BONE = "#f4efe6";
const P = [
  { id: "whey-2lb", kind: "tub", color: "#a8403c", name: "WHEY", sub: "PROTEIN", note: "2 lb · Chocolate", big: "24 g" },
  { id: "isolate-2lb", kind: "tub", color: "#2f3a4a", name: "ISOLATE", sub: "PROTEIN", note: "2 lb · Vainilla", big: "27 g" },
  { id: "mass-gainer-5lb", kind: "bag", color: "#c07a2c", name: "MASS", sub: "GAINER", note: "5 lb · Cacao", big: "620 kcal" },
  { id: "creatina-300g", kind: "tub", color: "#3d6a4a", name: "CREATINA", sub: "MONOHIDRATO", note: "300 g · Sin sabor", big: "100 %" },
  { id: "pre-explosivo", kind: "tub", color: "#d0402c", name: "PRE", sub: "EXPLOSIVO", note: "300 g · Frutos rojos", big: "200 mg" },
  { id: "bcaa-300g", kind: "tub", color: "#2f6f8f", name: "BCAA", sub: "2:1:1", note: "300 g · Limón", big: "5 g" },
  { id: "glutamina-300g", kind: "tub", color: "#5a4a8a", name: "GLUTAMINA", sub: "PURA", note: "300 g · Sin sabor", big: "5 g" },
  { id: "multivitaminico-60", kind: "bottle", color: "#c9a227", name: "MULTI", sub: "VITAMÍNICO", note: "60 cápsulas", big: "60" },
  { id: "omega3-90", kind: "bottle", color: "#2f7f86", name: "OMEGA 3", sub: "EPA · DHA", note: "90 cápsulas", big: "90" },
  { id: "barras-proteina-12", kind: "box", color: "#6b3f2a", name: "PROTEIN", sub: "BARS", note: "Caja de 12", big: "20 g" },
];
const label = (p, x, y, w, h) => `
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${BONE}"/>
  <text x="${x + w / 2}" y="${y + 34}" text-anchor="middle" font-family="Sora,Arial Black,sans-serif" font-weight="800" font-size="13" letter-spacing="3" fill="${R}">SUPPLEFIT</text>
  <text x="${x + w / 2}" y="${y + 78}" text-anchor="middle" font-family="Arial Black,sans-serif" font-weight="900" font-size="${p.name.length > 8 ? 27 : 36}" fill="${INK}">${p.name}</text>
  <text x="${x + w / 2}" y="${y + 104}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="15" letter-spacing="2" fill="${p.color}">${p.sub}</text>
  <rect x="${x + w / 2 - 44}" y="${y + 120}" width="88" height="34" rx="17" fill="${p.color}"/>
  <text x="${x + w / 2}" y="${y + 143}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="16" fill="#fff">${p.big}</text>
  <text x="${x + w / 2}" y="${y + h - 14}" text-anchor="middle" font-family="Arial,sans-serif" font-size="12" fill="#555">${p.note}</text>`;
function art(p) {
  let body = "";
  if (p.kind === "tub") body = `
    <ellipse cx="300" cy="500" rx="150" ry="22" fill="rgba(0,0,0,.18)"/>
    <rect x="150" y="180" width="300" height="320" rx="26" fill="${p.color}"/>
    <rect x="165" y="190" width="30" height="300" rx="14" fill="rgba(255,255,255,.18)"/>
    <rect x="140" y="120" width="320" height="76" rx="22" fill="${INK}"/>
    <rect x="150" y="130" width="300" height="14" rx="7" fill="rgba(255,255,255,.18)"/>
    ${label(p, 185, 236, 230, 210)}`;
  if (p.kind === "bag") body = `
    <ellipse cx="300" cy="510" rx="170" ry="22" fill="rgba(0,0,0,.18)"/>
    <path d="M150 150 Q300 120 450 150 L475 490 Q300 520 125 490 Z" fill="${p.color}"/>
    <path d="M150 150 Q300 120 450 150 L450 180 Q300 150 150 180 Z" fill="${INK}"/>
    <path d="M150 150 Q300 120 450 150" stroke="rgba(255,255,255,.35)" stroke-width="4" fill="none"/>
    ${label(p, 185, 235, 230, 215)}`;
  if (p.kind === "bottle") body = `
    <ellipse cx="300" cy="505" rx="120" ry="18" fill="rgba(0,0,0,.18)"/>
    <rect x="195" y="210" width="210" height="295" rx="30" fill="${p.color}"/>
    <rect x="205" y="220" width="22" height="275" rx="11" fill="rgba(255,255,255,.22)"/>
    <rect x="225" y="165" width="150" height="62" rx="14" fill="${INK}"/>
    <rect x="215" y="195" width="170" height="30" rx="8" fill="${INK}"/>
    ${label(p, 212, 262, 176, 215).replace(/font-size="27"/, 'font-size="22"')}`;
  if (p.kind === "box") body = `
    <ellipse cx="300" cy="500" rx="190" ry="20" fill="rgba(0,0,0,.18)"/>
    <rect x="110" y="210" width="380" height="285" rx="14" fill="${p.color}"/>
    <rect x="110" y="210" width="380" height="42" rx="14" fill="${INK}"/>
    ${label(p, 160, 262, 280, 210).replace(/font-size="36"/, 'font-size="40"')}
    <g transform="translate(440 196) rotate(-14)"><rect x="-70" y="-24" width="140" height="48" rx="10" fill="#8a5a3a"/><rect x="-70" y="-24" width="140" height="14" rx="7" fill="rgba(255,255,255,.25)"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
    <defs><radialGradient id="bg" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#fbf8f2"/><stop offset="1" stop-color="#e3d9c3"/></radialGradient></defs>
    <rect width="600" height="600" fill="url(#bg)"/>${body}
    <text x="300" y="578" text-anchor="middle" font-family="Arial,sans-serif" font-size="11" fill="#8a8378">Ilustración de ejemplo</text></svg>`;
}
(async () => {
  const b = await chromium.launch(); const pg = await (await b.newContext({ viewport: { width: 600, height: 600 } })).newPage();
  for (const p of P) { await pg.setContent(`<body style="margin:0">${art(p)}</body>`); await pg.screenshot({ path: OUT + p.id + ".png" }); }
  await b.close(); console.log("Ilustraciones:", P.length);
})();
