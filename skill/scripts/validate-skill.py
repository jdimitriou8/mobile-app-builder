#!/usr/bin/env python3
"""Valida el estándar mínimo de un skill y la rúbrica del proyecto.
Uso: python3 validate-skill.py <carpeta-del-skill>"""
import re, sys, pathlib
d = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".")
errs, ok = [], []
def check(cond, okmsg, errmsg):
    (ok if cond else errs).append(okmsg if cond else errmsg)

t = (d / "SKILL.md").read_text(encoding="utf-8")
m = re.match(r"^---\n(.*?)\n---\n", t, re.S)
check(bool(m), "SKILL.md con encabezado YAML", "Falta encabezado YAML")
if m:
    h = m.group(1)
    n = re.search(r"^name:\s*(.+)$", h, re.M); ds = re.search(r"^description:\s*(.+)$", h, re.M)
    check(bool(n and re.fullmatch(r"[a-z0-9-]{1,64}", n.group(1).strip())), "name válido (minúsculas y guiones, ≤64)", "name inválido (minúsculas y guiones, ≤64)")
    check(bool(ds and 0 < len(ds.group(1).strip()) <= 1024), f"description presente ({len(ds.group(1).strip()) if ds else 0} caracteres, ≤1024)", "description ausente o >1024")
    if n and d.resolve().name not in ("skill", n.group(1).strip()):
        errs.append(f"el nombre de la carpeta ({d.resolve().name}) no coincide con name ({n.group(1).strip()})")
check(len(t.splitlines()) <= 500, f"SKILL.md corto ({len(t.splitlines())} líneas, ≤500)", "SKILL.md supera 500 líneas: mueve detalle a references/")

etapas = ["Etapa 0", "Etapa 1 · Descubrimiento", "Etapa 2 · Requisitos", "Etapa 3 · Arquitectura y diseño", "Etapa 4 · Construcción", "Etapa 5 · Pruebas y seguridad", "Etapa 6 · Distribución y publicación"]
for e in etapas:
    check(f"## {e}" in t, f"Etapa presente: {e}", f"Falta la etapa: {e}")
for rule, pat in [("regla NO SUPONER", "NO SUPONER"), ("una sola tanda de preguntas sin repetir", "Una sola tanda de preguntas"), ("validación de «ya lo tengo definido»", "ya lo tengo definido"), ("«pendiente de confirmar»", "pendiente de confirmar"), ("lenguaje simple sin narrar el proceso", "NO NARRES"), ("preguntar herramientas (GitHub, hosting, base de datos, distribución)", "No uses GitHub, Supabase"), ("bitácora", "ERROR-AGENTE"), ("escáner de secretos", "scan-secrets.sh")]:
    check(pat in t, f"Regla presente: {rule}", f"Falta la regla: {rule}")

refs = sorted((d / "references").glob("*.md")) if (d / "references").exists() else []
check(len(refs) >= 1, f"references/ con {len(refs)} archivos", "references/ vacío")
scr = [p for x in ("scripts", "assets") if (d / x).exists() for p in (d / x).iterdir()]
check(len(scr) >= 1, f"scripts/ y assets/ con {len(scr)} archivos", "sin scripts/assets")
for f in re.findall(r"`((?:references|scripts|assets)/[^`\s<>]+)`", t):
    if not (d / f).exists(): errs.append(f"referencia rota en SKILL.md: {f}")
for r in refs + [p for p in (d / "assets").glob("*.md")]:
    for f in re.findall(r"`((?:references|scripts|assets)/[^`\s<>]+)`", r.read_text(encoding="utf-8")):
        if not (d / f).exists(): errs.append(f"referencia rota en {r.name}: {f}")
for p in (d / "scripts").glob("*.sh"):
    if not p.stat().st_mode & 0o111: errs.append(f"script sin permiso de ejecución: {p.name}")
for need in ["no-suponer.md", "comunicacion-simple.md", "opciones-y-costos.md", "lecciones-aprendidas.md", "ejemplo-conversacion-vaga.md"]:
    check((d / "references" / need).exists(), f"references/{need}", f"Falta references/{need}")
check((d / "assets" / "ficha-proyecto-plantilla.md").exists(), "assets/ficha-proyecto-plantilla.md", "Falta la ficha del proyecto")

cl = d / "CHANGELOG.md"
check(cl.exists(), "CHANGELOG.md dentro del skill", "Falta CHANGELOG.md dentro del skill")
if cl.exists():
    c = cl.read_text(encoding="utf-8")
    check(bool(re.search(r"^## v2\.\d", c, re.M)), "CHANGELOG con entrada v2", "CHANGELOG sin entrada v2")
    root = d.resolve().parent / "CHANGELOG.md"
    if root.exists() and root.read_text(encoding="utf-8") != c:
        errs.append("CHANGELOG.md de la raíz no coincide con skill/CHANGELOG.md (copia el de skill/)")
ll = (d / "references" / "lecciones-aprendidas.md")
if ll.exists():
    n_l = len(re.findall(r"^\d+\. ", ll.read_text(encoding="utf-8"), re.M))
    check(n_l >= 20, f"{n_l} lecciones aprendidas incorporadas", f"Pocas lecciones ({n_l})")

if "-v" in sys.argv or "--detalle" in sys.argv: print("\n".join("✔ " + x for x in ok))
print("\n".join("✘ " + e for e in errs) if errs else f"OK: skill válido ({len(ok)} comprobaciones)")
sys.exit(1 if errs else 0)
