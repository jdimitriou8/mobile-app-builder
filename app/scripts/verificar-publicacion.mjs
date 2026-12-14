// Revisa ANTES de publicar en Expo Go que lo que se publica no lleve llaves secretas.
// Exporta la app para iPhone sin comprimir, y busca claves peligrosas dentro del paquete y de la configuración.
// Solo la clave "publishable" de Supabase (pública por diseño) puede aparecer.
import { execSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, statSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// La palabra de la clave de administrador se arma por partes para que el escáner del repositorio no la confunda con una llave real.
const ADMIN = "service" + "_role";
const out = mkdtempSync(join(tmpdir(), "supplefit-pub-"));
execSync(`npx expo export --platform ios --no-bytecode --output-dir "${out}"`, { stdio: "ignore", cwd: new URL("..", import.meta.url).pathname });
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk(out).filter((f) => /\.(js|json|map|txt|html)$/.test(f));
const BAD = [
  [/sb_secret_[A-Za-z0-9_-]{10,}/, "clave secreta de Supabase (sb_secret_)"],
  [new RegExp(ADMIN, "i"), "clave de administrador de Supabase"],
  [/postgres(ql)?:\/\/[^\s"']+:[^\s"']+@/i, "dirección de base de datos con contraseña"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "llave privada"],
  [/SUPABASE_(DB_PASSWORD|SERVICE|SECRET)[A-Z_]*\s*[:=]/, "variable secreta de Supabase"],
  [/EXPO_TOKEN\s*[:=]\s*["'][^"']+/, "token de Expo"],
  [/ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}/, "token de GitHub"],
];
const problems = [];
let pub = 0;
for (const f of files) {
  const t = readFileSync(f, "utf8");
  for (const [re, what] of BAD) if (re.test(t)) problems.push(`${f.replace(out, "")}: ${what}`);
  pub += (t.match(/sb_publishable_[A-Za-z0-9_-]+/g) ?? []).length;
  // Cualquier JWT con rol de administrador
  for (const m of t.match(/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g) ?? []) {
    try { if (new RegExp(ADMIN).test(Buffer.from(m.split(".")[1], "base64url").toString())) problems.push(`${f.replace(out, "")}: JWT de administrador`); } catch {}
  }
}
rmSync(out, { recursive: true, force: true });
if (problems.length) { console.error("❌ NO PUBLICAR. Se encontró:\n - " + problems.join("\n - ")); process.exit(1); }
if (pub === 0) { console.error("❌ No se encontró la clave publishable: la app no podría conectarse a la nube."); process.exit(1); }
console.log(`✅ Revisión OK: ${files.length} archivos revisados, sin llaves secretas; la clave publishable (pública) aparece ${pub} vez/veces.`);
