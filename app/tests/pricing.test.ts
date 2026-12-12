import { describe, expect, it } from "vitest";
import { cartTotals, clampQty, lineTotal, unitPrice } from "../lib/pricing";
import type { Product } from "../lib/products";

const whey = { id: "whey", price: 42, wholesalePrice: 38, wholesaleMinQty: 5 } as Product;

describe("precios y carrito", () => {
  it("aplica el precio por mayor solo desde la cantidad mínima", () => {
    expect(unitPrice(whey, 4)).toBe(42);
    expect(unitPrice(whey, 5)).toBe(38);
  });
  it("calcula el total de una línea", () => {
    expect(lineTotal(whey, 5)).toBe(190);
    expect(lineTotal(whey, 1)).toBe(42);
  });
  it("limita la cantidad entre 1 y 99 y tolera valores raros", () => {
    expect(clampQty(0)).toBe(1);
    expect(clampQty(500)).toBe(99);
    expect(clampQty(2.9)).toBe(2);
    expect(clampQty(NaN)).toBe(1);
  });
  it("suma el envío según Servientrega ($5) o repartidor local ($7)", () => {
    const lines = [{ product: whey, qty: 1 }];
    expect(cartTotals(lines, "servientrega")).toEqual({ subtotal: 42, shipping: 5, total: 47 });
    expect(cartTotals(lines, "local")).toEqual({ subtotal: 42, shipping: 7, total: 49 });
  });
  it("un carrito vacío no cobra envío", () => {
    expect(cartTotals([], "local")).toEqual({ subtotal: 0, shipping: 0, total: 0 });
  });
});
