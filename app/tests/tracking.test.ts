import { describe, expect, it } from "vitest";
import { advance, dueStage, guideFor, STAGE_MS, stageIndex, Trackable } from "../lib/tracking";
import { routePoint, truckProgress, destFor, BODEGA } from "../lib/map";

const t0 = new Date("2026-12-12T10:00:00Z").getTime();
const base = (over: Partial<Trackable> = {}): Trackable => ({ id: 1050, payment: "verificado", verifiedAt: new Date(t0).toISOString(), events: [{ kind: "recibido", at: new Date(t0 - 1000).toISOString() }, { kind: "pago_verificado", at: new Date(t0).toISOString() }], ...over });

describe("seguimiento automático", () => {
  it("avanza una etapa cada STAGE_MS hasta entregar", () => {
    expect(dueStage(t0, t0)).toBe(1);
    expect(dueStage(t0, t0 + STAGE_MS)).toBe(2);
    expect(dueStage(t0, t0 + 10 * STAGE_MS)).toBe(5);
  });
  it("registra los pasos con su hora y asigna la guía al enviarse", () => {
    const o = advance(base(), t0 + 3 * STAGE_MS);
    expect(stageIndex(o.events)).toBe(4);
    expect(o.guide).toBe(guideFor(1050));
    expect(o.events.find((e) => e.kind === "enviado")?.at).toBe(new Date(t0 + 2 * STAGE_MS).toISOString());
  });
  it("entrega y fija la fecha de entrega al final", () => {
    const o = advance(base(), t0 + 10 * STAGE_MS);
    expect(o.deliveredAt).toBe(new Date(t0 + 4 * STAGE_MS).toISOString());
  });
  it("no avanza pedidos con pago pendiente o rechazado, y devuelve el mismo objeto si no hay cambios", () => {
    const pend = base({ payment: "pendiente", verifiedAt: undefined });
    expect(advance(pend, t0 + 99 * STAGE_MS)).toBe(pend);
    const same = base();
    expect(advance(same, t0)).toBe(same);
  });
  it("el repartidor local no genera guía de Servientrega", () => {
    expect(advance(base({ shippingMethod: "local" }), t0 + 4 * STAGE_MS).guide).toBeUndefined();
  });
});

describe("mapa simulado", () => {
  it("la ruta empieza en la bodega y termina en el destino", () => {
    const d = destFor(1050);
    expect(routePoint(d, 0)).toEqual(BODEGA);
    const end = routePoint(d, 1);
    expect(Math.round(end.x)).toBe(d.x);
    expect(Math.round(end.y)).toBe(d.y);
  });
  it("el camión solo aparece desde que el pedido se envía", () => {
    expect(truckProgress(2, 0, STAGE_MS)).toBeNull();
    expect(truckProgress(4, STAGE_MS, STAGE_MS)).toBeCloseTo(0.9);
    expect(truckProgress(5, 0, STAGE_MS)).toBe(1);
  });
});
