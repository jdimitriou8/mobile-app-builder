import type { Order } from "./orders";
import { estimateWindow } from "./shipping";

// Fecha estimada de entrega de un pedido (cuenta desde que se verificó el pago; si aún no, desde que se hizo).
export function orderEstimate(o: Pick<Order, "shippingMethod" | "verifiedAt" | "createdAt">): { from: Date; to: Date } {
  return estimateWindow(o.shippingMethod, new Date(o.verifiedAt ?? o.createdAt));
}

// Último instante en que la entrega todavía es "a tiempo" (fin del último día estimado).
export function deadline(o: Pick<Order, "shippingMethod" | "verifiedAt" | "createdAt">): Date {
  const d = new Date(orderEstimate(o).to);
  d.setHours(23, 59, 59, 999);
  return d;
}

// ¿El cliente ya puede reportar demora? Solo si pasó la fecha estimada y el pedido no se entregó.
export function canReportDelay(o: Order, nowMs: number): boolean {
  return o.payment === "verificado" && !o.deliveredAt && !o.delayReport && nowMs > deadline(o).getTime();
}

// Para el dueño: ¿el cliente tuvo razón?
export function delayVerdict(o: Order): { justified: boolean; text: string } {
  const r = o.delayReport;
  if (!r) return { justified: false, text: "Sin reporte." };
  if (r.simulated) return { justified: true, text: "Reporte simulado en la demo: se contó como si ya hubiera pasado la fecha estimada." };
  const limit = deadline(o).getTime();
  const late = new Date(r.at).getTime() > limit && (!o.deliveredAt || new Date(o.deliveredAt).getTime() > limit);
  return late
    ? { justified: true, text: "El cliente tiene razón: pasó la fecha estimada y el pedido seguía sin entregarse al reportar." }
    : { justified: false, text: "El pedido llegó o aún está dentro de la fecha estimada: no hay demora." };
}
