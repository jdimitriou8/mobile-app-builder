// @ts-ignore: las pruebas corren en Node (sin tipos de Node instalados en la app)
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CATEGORIES, filterByCategory, getProducts } from "../lib/products";

describe("catálogo de ejemplo", () => {
  it("tiene entre 8 y 10 productos con ids únicos y precios coherentes", async () => {
    const ps = await getProducts();
    expect(ps.length).toBeGreaterThanOrEqual(8);
    expect(ps.length).toBeLessThanOrEqual(10);
    expect(new Set(ps.map((p) => p.id)).size).toBe(ps.length);
    for (const p of ps) {
      expect(p.price).toBeGreaterThan(0);
      expect(p.wholesalePrice).toBeLessThan(p.price);
    }
  });
  it("cada categoría del catálogo tiene productos", async () => {
    const ps = await getProducts();
    for (const c of CATEGORIES.filter((x) => x !== "Todos")) expect(filterByCategory(ps, c).length).toBeGreaterThan(0);
  });
  it("el SQL de la nube trae los mismos productos y permite las categorías nuevas", async () => {
    const ps = await getProducts();
    const sql = readFileSync(new URL("../../supabase/productos-extra.sql", import.meta.url), "utf8");
    const nube = readFileSync(new URL("../../supabase/nube.sql", import.meta.url), "utf8");
    for (const p of ps.slice(5)) { expect(sql).toContain(`'${p.id}'`); expect(nube).toContain(`'${p.id}'`); }
    for (const c of ["Aminoácidos", "Vitaminas", "Snacks"]) { expect(sql).toContain(c); expect(nube).toContain(c); }
  });
});
