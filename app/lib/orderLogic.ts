import { DEFAULT_SHIPPING, ShippingMethod } from "./shipping";
import { OrderEvent, STAGES, stageIndex } from "./tracking";

// Todo SIMULADO: el pago no se cobra ni se verifica con ningún banco real.
export type PaymentStatus = "pendiente" | "verificado" | "rechazado";
export type DemoOutcome = "valido" | "monto_distinto";

export type Channel = "app" | "correo" | "whatsapp";
export const CHANNEL_LABEL: Record<Channel, string> = { app: "la app", correo: "correo", whatsapp: "WhatsApp" };
export type Notice = { at: string; channel: Channel; auto: boolean; kind?: "pago" | "demora" }; // aviso al cliente (simulado)

export type DelayReport = { at: string; simulated: boolean; resolution?: { at: string; outcome: "bonificacion" | "sin_demora" } };

export type OrderItem = { productId: string; name: string; emoji: string; qty: number; unitPrice: number };
export type Order = {
  id: number;
  customer: string; // "Tú" para los pedidos de quien prueba; nombres inventados para la tienda de ejemplo
  mine: boolean; // true si lo hizo esta persona como cliente
  cloud?: boolean; // true si viene de la nube (cuenta real)
  phone?: string; // teléfono del cliente (solo pedidos de la nube)
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  shippingMethod: ShippingMethod;
  total: number;
  payment: PaymentStatus;
  demoOutcome: DemoOutcome;
  createdAt: string;
  verifiedAt?: string;
  deliveredAt?: string;
  guide?: string;
  delayReport?: DelayReport; // el cliente reporta que su pedido se demoró; el dueño lo revisa
  notices?: Notice[]; // avisos enviados al cliente (ej.: pago rechazado)
  events: OrderEvent[]; // historial con hora de cada paso (sirve para reclamos)
};

// Grupos para la lista de pedidos: lo que está en curso, lo ya entregado y lo rechazado.
export type OrderGroup = "en_curso" | "entregados" | "rechazados";
export type OrderFilter = OrderGroup | "todos";

export function orderGroup(o: Order): OrderGroup {
  if (o.payment === "rechazado") return "rechazados";
  if (o.deliveredAt) return "entregados";
  return "en_curso";
}

export function filterOrders(orders: Order[], filter: OrderFilter): Order[] {
  const list = filter === "todos" ? orders : orders.filter((o) => orderGroup(o) === filter);
  return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt)); // más nuevo primero
}

export function countOrders(orders: Order[]): Record<OrderFilter, number> {
  return {
    todos: orders.length,
    en_curso: orders.filter((o) => orderGroup(o) === "en_curso").length,
    entregados: orders.filter((o) => orderGroup(o) === "entregados").length,
    rechazados: orders.filter((o) => orderGroup(o) === "rechazados").length,
  };
}


export function statusLabel(payment: PaymentStatus): string {
  return { pendiente: "Verificando pago…", verificado: "Pago verificado", rechazado: "Pago rechazado" }[payment];
}

// Etiqueta del pedido completo: pago pendiente/rechazado, o la etapa actual del envío.
export function orderStatusLabel(o: Order): string {
  if (o.payment === "verificado") return STAGES[stageIndex(o.events)].label;
  return statusLabel(o.payment);
}

// Pedidos guardados por versiones anteriores de la app: se completan los campos nuevos.
export function normalizeOrder(raw: Partial<Order> & { id: number; createdAt: string; payment: PaymentStatus }): Order {
  const o = raw as Order;
  const events = o.events ?? [{ kind: "recibido" as const, at: o.createdAt }];
  const verifiedAt = o.verifiedAt ?? (o.payment === "verificado" ? o.createdAt : undefined);
  return { ...o, shippingMethod: o.shippingMethod ?? DEFAULT_SHIPPING, customer: !o.customer || o.customer === "Tú" ? "Cliente de prueba" : o.customer, mine: o.mine ?? true, events, verifiedAt };
}

