import type { Order, OrderItem, PaymentStatus } from "./orders";
import { advance, OrderEvent, STAGES, STAGE_MS } from "./tracking";

// Datos FICTICIOS para la demo (nombres y pedidos inventados).
const MIN = 60_000;
const DAY = 86_400_000;
const iso = (ms: number) => new Date(ms).toISOString();

type Seed = { local?: boolean; id: number; customer: string; items: OrderItem[]; verifiedMsAgo?: number; rejected?: boolean };

const item = (name: string, emoji: string, qty: number, unitPrice: number): OrderItem => ({ productId: `ej-${name}`, name, emoji, qty, unitPrice });

const SHOP: Seed[] = [
  { local: true, id: 2001, customer: "Carlos M.", items: [item("Whey Protein 2lb", "🥛", 1, 42)], verifiedMsAgo: 5 * MIN },
  { id: 2002, customer: "Ana P.", items: [item("Creatina Monohidrato 300g", "⚡", 2, 24)], verifiedMsAgo: 2 * STAGE_MS + 5_000 }, // enviado
  { id: 2003, customer: "Gimnasio PowerFit", items: [item("Whey Protein 2lb", "🥛", 10, 38), item("Creatina Monohidrato 300g", "⚡", 5, 21)], verifiedMsAgo: 5_000 }, // recién verificado
  { id: 2004, customer: "Distribuidora Costa", items: [item("Mass Gainer 5lb", "🍌", 6, 44)], verifiedMsAgo: 3 * STAGE_MS + 5_000 }, // en camino
  { id: 2005, customer: "Luis R.", items: [item("Pre-entreno Explosivo", "🔥", 1, 30)], rejected: true },
  { id: 2006, customer: "María G.", items: [item("Proteína Isolate 2lb", "💪", 1, 55)], verifiedMsAgo: 2 * 60 * MIN },
  { local: true, id: 2007, customer: "Grupo Amigos Fit", items: [item("Pre-entreno Explosivo", "🔥", 5, 27)], verifiedMsAgo: STAGE_MS + 5_000 }, // preparando
];

// Pedidos de otros clientes para la vista del dueño. Los que están en curso siguen avanzando solos.
export function seedShopOrders(now: Date = new Date()): Order[] {
  const nowMs = now.getTime();
  return SHOP.map((s) => {
    const subtotal = s.items.reduce((n, i) => n + i.qty * i.unitPrice, 0);
    const createdMs = nowMs - (s.verifiedMsAgo ?? 12 * MIN) - MIN;
    const events: OrderEvent[] = [{ kind: "recibido", at: iso(createdMs) }];
    const method = s.local ? ("local" as const) : ("servientrega" as const);
    const ship = s.local ? 7 : 5;
    let order: Order = { id: s.id, shippingMethod: method, shipping: ship, customer: s.customer, mine: false, items: s.items, subtotal, total: subtotal + ship, payment: "pendiente", demoOutcome: "valido", createdAt: iso(createdMs), events };
    if (s.rejected) {
      order = { ...order, payment: "rechazado", demoOutcome: "monto_distinto", events: [...events, { kind: "pago_rechazado", at: iso(createdMs + MIN) }], notices: [{ at: iso(createdMs + MIN), channel: "app", auto: true }] };
    } else {
      const verifiedAt = iso(nowMs - (s.verifiedMsAgo ?? 0));
      order = advance({ ...order, payment: "verificado", verifiedAt, events: [...events, { kind: "pago_verificado", at: verifiedAt }] }, nowMs);
    }
    if (s.id === 2004) order = { ...order, delayReport: { at: iso(nowMs), simulated: true } }; // ejemplo: el cliente reportó demora
    return order;
  });
}

// Pedidos de ejemplo de meses anteriores del cliente, solo para probar la lista con historial largo.
export function sampleHistory(now: Date = new Date()): Order[] {
  const nowMs = now.getTime();
  const mk = (id: number, days: number, name: string, emoji: string, qty: number, unit: number, payment: PaymentStatus): Order => {
    const createdMs = nowMs - days * DAY;
    const subtotal = qty * unit;
    const events: OrderEvent[] = [{ kind: "recibido", at: iso(createdMs) }];
    const base = { id, customer: "Cliente de prueba", mine: true, items: [item(name, emoji, qty, unit)], subtotal, shipping: 5, shippingMethod: "servientrega" as const, total: subtotal + 5, createdAt: iso(createdMs) };
    if (payment === "rechazado") return { ...base, payment, demoOutcome: "monto_distinto", events: [...events, { kind: "pago_rechazado", at: iso(createdMs + MIN) }] };
    const verifiedAt = iso(createdMs + 2 * MIN);
    const steps = [2 * MIN, 60 * MIN, DAY, DAY + 2 * 60 * MIN, 2 * DAY];
    const all: OrderEvent[] = [...events, ...STAGES.slice(1).map((s, i) => ({ kind: s.kind, at: iso(createdMs + steps[i]) }))];
    return { ...base, payment: "verificado", demoOutcome: "valido", verifiedAt, events: all, guide: `SERV-${880000 + id}`, deliveredAt: all[all.length - 1].at };
  };
  return [
    mk(1001, 150, "Whey Protein 2lb", "🥛", 1, 42, "verificado"),
    mk(1008, 120, "Creatina Monohidrato 300g", "⚡", 2, 24, "verificado"),
    mk(1015, 95, "Mass Gainer 5lb", "🍌", 1, 48, "rechazado"),
    mk(1022, 70, "Pre-entreno Explosivo", "🔥", 1, 30, "verificado"),
    mk(1030, 45, "Proteína Isolate 2lb", "💪", 1, 55, "verificado"),
    mk(1036, 30, "Whey Protein 2lb", "🥛", 5, 38, "verificado"),
    mk(1041, 14, "Creatina Monohidrato 300g", "⚡", 1, 24, "rechazado"),
    mk(1046, 6, "Pre-entreno Explosivo", "🔥", 2, 30, "verificado"),
  ];
}
