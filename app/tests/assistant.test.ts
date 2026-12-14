import { describe, expect, it } from "vitest";
import { MAX_USER_MESSAGES, normalize, reply } from "../lib/assistant";
import type { Product } from "../lib/products";

const P = (id: string, name: string, extra: Partial<Product> = {}) => ({ id, name, emoji: "x", category: "Proteínas", presentation: "2 lb", price: 40, wholesalePrice: 36, wholesaleMinQty: 5, lactose: "Contiene lactosa.", allergens: "Leche.", usage: "1 scoop.", purpose: "Recuperar.", nutrition: { calories: 100, protein: 20, carbs: 3, sugar: 1, fat: 1 }, ...extra }) as unknown as Product;
const products = [P("whey-2lb", "Whey Protein 2lb"), P("isolate-2lb", "Proteína Isolate 2lb"), P("mass-gainer-5lb", "Mass Gainer 5lb"), P("creatina-300g", "Creatina Monohidrato 300g"), P("pre-explosivo", "Pre-entreno Explosivo")];

describe("asistente simulado", () => {
  it("normaliza acentos y signos", () => {
    expect(normalize("¿Cuánto TARDA el envío?")).toBe("cuanto tarda el envio");
  });
  it("responde el tiempo y costo de envío con las dos opciones y la promesa por demora", () => {
    const r = reply("¿Cuánto tarda el envío?", products, null);
    expect(r.text).toContain("1 a 2 días hábiles");
    expect(r.text).toContain("$7");
    expect(r.text).toMatch(/descuento/);
    expect(r.handoff).toBe(false);
  });
  it("una pregunta de costo de envío responde con las opciones de envío, NO con la lista de precios de productos", () => {
    for (const q of ["¿Cuánto cuesta enviar a Pichincha?", "cuanto vale el envio a quito", "¿cuánto cuesta enviarlo a Cuenca?"]) {
      const r = reply(q, products, null);
      expect(r.text).toContain("Servientrega");
      expect(r.text).toContain("Repartidor local");
      expect(r.text).toContain("$5");
      expect(r.text).toContain("$7");
      expect(r.text).toContain("1 a 2 días hábiles");
      expect(r.text).not.toContain("Whey Protein 2lb");
      expect(r.productIds).toEqual([]);
      expect(r.handoff).toBe(false);
    }
    expect(reply("cuánto cuesta enviar a Pichincha", products, null).text).toMatch(/solo llega en Guayaquil/);
    expect(reply("¿cuánto cuesta el whey?", products, null).text).toContain("precios");
  });
  it("si no entiende, lo dice claro, contacta a la tienda y lo registra", () => {
    const r = reply("¿aceptan bitcoin?", products, null);
    expect(r.text).toContain("No sé responder esa pregunta");
    expect(r.text).toContain("contactar a la tienda");
    expect(r.handoff).toBe(true);
    expect(r.reason).toBe("sin_respuesta");
  });
  it("ante preguntas de riesgos para la salud advierte y recomienda consultar, SIN recomendar productos", () => {
    for (const q of ["¿Cuáles son los riesgos de consumir mucho preentreno?", "es peligroso tomar cafeína en exceso", "efectos secundarios de la creatina"]) {
      const r = reply(q, products, null);
      expect(r.productIds).toEqual([]);
      expect(r.text).toMatch(/médico o nutricionista/);
      expect(r.text).toMatch(/dosis de la etiqueta/);
      expect(r.text).not.toMatch(/te sugiero/i);
    }
    expect(reply("riesgos del pre entreno", products, null).text).toMatch(/insomnio/);
    expect(reply("riesgos del pre entreno", products, null).text).toMatch(/taquicardia/);
  });
  it("reconoce los productos nuevos del catálogo", () => {
    const ps = [...products, P("bcaa-300g", "BCAA 2:1:1 300g"), P("omega3-90", "Omega 3 90 cápsulas")];
    expect(reply("tienen bcaa", ps, null).productIds).toEqual(["bcaa-300g"]);
    expect(reply("y el omega 3", ps, null).productIds).toEqual(["omega3-90"]);
  });
  it("recomienda según el objetivo y ofrece botones de producto", () => {
    const r = reply("qué me recomiendas para ganar masa muscular", products, null);
    expect(r.productIds).toEqual(["whey-2lb", "mass-gainer-5lb"]);
  });
  it("informa el estado del último pedido", () => {
    expect(reply("¿dónde está mi pedido?", products, { id: 1050, status: "En camino" }).text).toContain("#1050");
    expect(reply("dónde está mi pedido", products, null).text).toMatch(/Aún no tienes pedidos/);
  });
  it("lo que no sabe y los temas de salud pasan a la tienda", () => {
    const x = reply("tienen sabor fresa en cuaresma", products, null);
    expect(x.handoff).toBe(true);
    expect(x.reason).toBe("sin_respuesta");
    const salud = reply("estoy embarazada puedo tomar whey", products, null);
    expect(salud.handoff).toBe(true);
    expect(reply("quiero hablar con una persona", products, null).reason).toBe("pidio_contacto");
  });
  it("el límite de mensajes de la demo es 12", () => {
    expect(MAX_USER_MESSAGES).toBe(12);
  });
});
