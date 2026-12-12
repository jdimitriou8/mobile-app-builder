import { LOCAL_DRIVER_PHONE, SERVIENTREGA_PHONE } from "./contact";

// Opciones de envío (datos de EJEMPLO). Más adelante podrán venir de la base de datos.
export type ShippingMethod = "servientrega" | "local";

export const SHIPPING: Record<ShippingMethod, { label: string; cost: number; estimate: string; phone: string; contactLabel: string }> = {
  servientrega: { label: "Servientrega", cost: 5, estimate: "1 a 2 días hábiles", phone: SERVIENTREGA_PHONE, contactLabel: "Servientrega (envíos)" },
  local: { label: "Repartidor local", cost: 7, estimate: "1 día", phone: LOCAL_DRIVER_PHONE, contactLabel: "Repartidor local" },
};
export const SHIPPING_METHODS: ShippingMethod[] = ["servientrega", "local"];
export const DEFAULT_SHIPPING: ShippingMethod = "servientrega";

// Promesa si el pedido tarda más de lo estimado.
export const DELAY_PROMISE = "Si tu pedido tarda más de lo estimado, puedes reportarlo desde tu pedido y, si tienes razón, te damos un regalo o un 10% de descuento en tu próxima compra (ejemplo).";

export function shippingCost(m: ShippingMethod): number {
  return SHIPPING[m].cost;
}

// Suma días hábiles (lunes a viernes; no se cuentan feriados en el prototipo).
export function addBusinessDays(from: Date, days: number): Date {
  const d = new Date(from);
  let left = days;
  while (left > 0) {
    d.setDate(d.getDate() + 1);
    const w = d.getDay();
    if (w !== 0 && w !== 6) left--;
  }
  return d;
}

// Ventana de entrega estimada contando desde `base` (fecha del pago verificado o del pedido).
export function estimateWindow(method: ShippingMethod, base: Date): { from: Date; to: Date } {
  return method === "servientrega" ? { from: addBusinessDays(base, 1), to: addBusinessDays(base, 2) } : { from: addBusinessDays(base, 1), to: addBusinessDays(base, 1) };
}
