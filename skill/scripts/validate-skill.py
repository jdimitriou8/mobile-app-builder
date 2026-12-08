#!/usr/bin/env python3
"""Valida el estándar mínimo de un skill: python3 validate-skill.py <carpeta-del-skill>"""
import re, sys, pathlib
d = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".")
t = (d / "SKILL.md").read_text(encoding="utf-8")
m = re.match(r"^---\n(.*?)\n---\n", t, re.S)
errs = []
if not m: errs.append("Falta encabezado YAML")
else:
    h = m.group(1)
    n = re.search(r"^name:\s*(.+)$", h, re.M); ds = re.search(r"^description:\s*(.+)$", h, re.M)
    if not n or not re.fullmatch(r"[a-z0-9-]{1,64}", n.group(1).strip()): errs.append("name inválido (minúsculas y guiones, ≤64)")
    if not ds or len(ds.group(1).strip()) > 1024: errs.append("description ausente o >1024")
if not list((d / "references").glob("*.md")): errs.append("references/ vacío")
if not any((d / x).iterdir() for x in ("scripts", "assets") if (d / x).exists()): errs.append("sin scripts/assets")
for f in re.findall(r"`((?:references|scripts|assets)/[^`\s<>]+)`", t):
    if not (d / f).exists(): errs.append(f"referencia rota: {f}")
print("\n".join(errs) if errs else "OK: skill válido"); sys.exit(1 if errs else 0)
