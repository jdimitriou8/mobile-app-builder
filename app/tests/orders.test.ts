import { describe, expect, it } from "vitest";
import { countOrders, filterOrders, normalizeOrder, orderGroup, orderStatusLabel, Order } from "../lib/orderLogic";
import { rowToOrder } from "../lib/cloud";
import { contactPhone } from "../lib/contact";

const mk = (over: Partial<Order>): Order => ({ id: 1, customer: "x", mine: true, items: [], subtotal: 10, shipping: 5, shippingMethod: "servientrega", total: 15, payment: "verificado", demoOutcome: "valido", createdAt: "2026-12-01T10:00:00Z", events: [{ kind: "recibido", at: "2026-12-01T10:00:00Z" }], ...over });

describe("pedidos: grupos y filtros", () => {
  const list = [mk({ id: 1 }), mk({ id: 2, deliveredAt: "2026-12-02T10:00:00Z", createdAt: "2026-12-02T09:00:00Z" }), mk({ id: 3, payment: "rechazado", createdAt: "2026-12-03T09:00:00Z" })];
  it("clasifica en curso, entregados y rechazados", () => {
    expect(list.map(orderGroup)).toEqual(["en_curso", "entregados", "rechazados"]);
  });
  it("cuenta cada grupo y ordena del más nuevo al más antiguo", () => {
    expect(countOrders(list)).toEqual({ todos: 3, en_curso: 1, entregados: 1, rechazados: 1 });
    expect(filterOrders(list, "todos").map((o) => o.id)).toEqual([3, 2, 1]);
  });
  it("completa los pedidos guardados por versiones anteriores", () => {
    const old = normalizeOrder({ id: 9, createdAt: "2026-12-01T10:00:00Z", payment: "verificado", customer: "Tú" } as never);
    expect(old.mine).toBe(true);
    expect(old.shippingMethod).toBe("servientrega");
    expect(old.customer).toBe("Cliente de prueba");
    expect(old.verifiedAt).toBe("2026-12-01T10:00:00Z");
  });
  it("la etiqueta muestra el pago o la etapa actual", () => {
    expect(orderStatusLabel(mk({ payment: "pendiente" }))).toBe("Verificando pago…");
    expect(orderStatusLabel(mk({ payment: "rechazado" }))).toBe("Pago rechazado");
  });
});

describe("datos de la nube", () => {
  const row = { id: 1050, user_id: "u1", customer: "Ana", customer_phone: "0990000000", items: [{ productId: "whey", name: "Whey", emoji: "🥛", qty: 2, unitPrice: "42" }], subtotal: "84", shipping: "5", shipping_method: "servientrega", total: "89", payment: "verificado", demo_outcome: "valido", created_at: "2026-12-12T10:00:00Z", verified_at: "2026-12-12T10:00:02Z", rejected_at: null, notices: [], delay_report: null, profiles: { nombre: "Ana M.", telefono: "0991111111" } };
  it("convierte una fila de la base de datos en un pedido de la app", () => {
    const o = rowToOrder(row, "u1", new Date("2026-12-12T10:00:03Z").getTime());
    expect(o.mine).toBe(true);
    expect(o.cloud).toBe(true);
    expect(o.total).toBe(89);
    expect(o.items[0].unitPrice).toBe(42);
    expect(o.customer).toBe("Ana M.");
    expect(o.phone).toBe("0991111111"); // el teléfono actual del perfil
  });
  it("un pedido de otra persona no es 'mío' y el avance se calcula por la hora", () => {
    const later = new Date("2026-12-12T10:05:00Z").getTime();
    const o = rowToOrder(row, "otro", later);
    expect(o.mine).toBe(false);
    expect(o.deliveredAt).toBeDefined();
  });
  it("el teléfono de contacto es real en la nube y de ejemplo en la demo", () => {
    expect(contactPhone({ id: 5, cloud: true, phone: "" })).toBe("sin teléfono registrado");
    expect(contactPhone({ id: 5, cloud: true, phone: "0991" })).toBe("0991");
    expect(contactPhone({ id: 5 })).toMatch(/^\+593 98 000 /);
  });
});
