import { describe, expect, it } from "vitest";
import { addBusinessDays, estimateWindow } from "../lib/shipping";
import { canReportDelay, deadline, delayVerdict, orderEstimate } from "../lib/delay";
import { formatWindow } from "../lib/format";
import type { Order } from "../lib/orderLogic";

const d = (s: string) => new Date(s + "T10:00:00");
const iso = (dt: Date) => dt.toISOString().slice(0, 10);

describe("días hábiles y entrega estimada", () => {
  it("salta sábado y domingo", () => {
    expect(iso(addBusinessDays(d("2026-12-11"), 1))).toBe("2026-12-14"); // viernes → lunes
    expect(iso(addBusinessDays(d("2026-12-12"), 2))).toBe("2026-12-15"); // sábado → martes
  });
  it("Servientrega da 1 a 2 días hábiles y el repartidor local 1 día", () => {
    const s = estimateWindow("servientrega", d("2026-12-14"));
    expect([iso(s.from), iso(s.to)]).toEqual(["2026-12-15", "2026-12-16"]);
    const l = estimateWindow("local", d("2026-12-14"));
    expect(iso(l.from)).toBe(iso(l.to));
  });
  it("escribe la ventana en español", () => {
    expect(formatWindow(d("2026-12-14"), d("2026-12-15"))).toBe("entre el 14 dic 2026 y el 15 dic 2026");
    expect(formatWindow(d("2026-12-14"), d("2026-12-14"))).toBe("el 14 dic 2026");
  });
});

describe("reporte de demora", () => {
  const order = (over: Partial<Order> = {}) => ({ id: 1, shippingMethod: "servientrega", payment: "verificado", verifiedAt: "2026-12-14T10:00:00", createdAt: "2026-12-14T09:00:00", events: [], ...over }) as unknown as Order;
  it("solo se puede reportar pasada la fecha estimada y sin entrega", () => {
    const o = order();
    const limit = deadline(o).getTime();
    expect(canReportDelay(o, limit - 1000)).toBe(false);
    expect(canReportDelay(o, limit + 1000)).toBe(true);
    expect(canReportDelay(order({ deliveredAt: "2026-12-15T10:00:00" }), limit + 1000)).toBe(false);
    expect(orderEstimate(o).to.getDate()).toBe(16);
  });
  it("el dueño ve si el cliente tuvo razón", () => {
    const late = order({ delayReport: { at: "2026-12-18T10:00:00", simulated: false } });
    expect(delayVerdict(late).justified).toBe(true);
    const early = order({ delayReport: { at: "2026-12-15T10:00:00", simulated: false } });
    expect(delayVerdict(early).justified).toBe(false);
    const delivered = order({ deliveredAt: "2026-12-15T12:00:00", delayReport: { at: "2026-12-18T10:00:00", simulated: false } });
    expect(delayVerdict(delivered).justified).toBe(false);
    expect(delayVerdict(order({ delayReport: { at: "2026-12-14T11:00:00", simulated: true } })).text).toMatch(/simulado/);
  });
});
