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
export const DELAY_PROMISE = "Si tu pedido tarda más de lo estimado, te damos un regalo o un 10% de descuento en tu próxima compra (ejemplo).";

export function shippingCost(m: ShippingMethod): number {
  return SHIPPING[m].cost;
}
