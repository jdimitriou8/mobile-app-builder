// @ts-ignore: las pruebas corren en Node (sin tipos de Node instalados en la app)
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { getProducts } from "../lib/products";

describe("imágenes de productos", () => {
  it("cada producto tiene su imagen en assets/productos/ y está en la lista generada", async () => {
    const list = readFileSync(new URL("../lib/productImages.ts", import.meta.url), "utf8");
    for (const p of await getProducts()) {
      expect(existsSync(new URL(`../assets/productos/${p.id}.jpg`, import.meta.url)), p.id).toBe(true);
      expect(list).toContain(`"${p.id}"`);
    }
  });
});
