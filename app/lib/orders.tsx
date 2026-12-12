import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react";
import { sampleHistory, seedShopOrders } from "./demoData";
import { DEFAULT_SHIPPING, ShippingMethod } from "./shipping";
import { advance, OrderEvent, STAGES, stageIndex } from "./tracking";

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

type NewOrder = Pick<Order, "items" | "subtotal" | "shipping" | "shippingMethod" | "total" | "demoOutcome">;

type OrdersState = {
  orders: Order[];
  now: number; // reloj de la app (se actualiza cada segundo)
  createOrder: (data: NewOrder) => Order;
  retryPayment: (id: number, outcome: DemoOutcome) => void;
  notifyCustomer: (id: number, channel: Channel, kind?: "pago" | "demora") => void;
  reportDelay: (id: number, simulated: boolean) => void;
  resolveDelay: (id: number, outcome: "bonificacion" | "sin_demora") => void;
  addSampleHistory: () => void;
  seedShop: () => void;
  reset: () => void;
};

const KEY = "supplefit.orders";
const FIRST_ID = 1050;
const VERIFY_DELAY_MS = 1500;
const Ctx = createContext<OrdersState | null>(null);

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

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Verificación automática SIMULADA del comprobante.
  const resolveLater = useCallback((id: number, outcome: DemoOutcome) => {
    const t = setTimeout(() => {
      const at = new Date().toISOString();
      setOrders((cur) =>
        cur.map((o) => {
          if (o.id !== id || o.payment !== "pendiente") return o;
          return outcome === "valido"
            ? { ...o, payment: "verificado", verifiedAt: at, events: [...o.events, { kind: "pago_verificado", at }] }
            : { ...o, payment: "rechazado", events: [...o.events, { kind: "pago_rechazado", at }], notices: [...(o.notices ?? []), { at, channel: "app", auto: true }] }; // aviso automático
        }),
      );
    }, VERIFY_DELAY_MS);
    timers.current.push(t);
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = (JSON.parse(raw) as Order[]).map(normalizeOrder);
        setOrders(saved);
        // Si la app se cerró mientras se verificaba, se resuelve al volver.
        saved.filter((o) => o.payment === "pendiente" && o.mine).forEach((o) => resolveLater(o.id, o.demoOutcome));
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, [resolveLater]);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(KEY, JSON.stringify(orders)).catch(() => {});
  }, [orders, loaded]);

  // Reloj: cada segundo los pedidos verificados avanzan solos a la etapa que les toca.
  useEffect(() => {
    const tick = setInterval(() => {
      const t = Date.now();
      setNow(t);
      setOrders((cur) => {
        let changed = false;
        const next = cur.map((o) => {
          const a = advance(o, t);
          if (a !== o) changed = true;
          return a;
        });
        return changed ? next : cur;
      });
    }, 1000);
    return () => clearInterval(tick);
  }, []);

  const createOrder = useCallback(
    (data: NewOrder): Order => {
      const id = Math.max(FIRST_ID - 1, ...orders.filter((o) => o.mine).map((o) => o.id)) + 1;
      const createdAt = new Date().toISOString();
      const order: Order = { ...data, id, customer: "Cliente de prueba", mine: true, payment: "pendiente", createdAt, events: [{ kind: "recibido", at: createdAt }] };
      setOrders((cur) => [order, ...cur]);
      resolveLater(id, data.demoOutcome);
      return order;
    },
    [orders, resolveLater],
  );

  // El dueño (o la app) avisa al cliente por un canal; es SIMULADO, no se envía nada real.
  const notifyCustomer = useCallback((id: number, channel: Channel, kind: "pago" | "demora" = "pago") => {
    const at = new Date().toISOString();
    setOrders((cur) => cur.map((o) => (o.id === id ? { ...o, notices: [...(o.notices ?? []), { at, channel, auto: false, kind }] } : o)));
  }, []);

  // Simula subir un comprobante nuevo tras un rechazo; se vuelve a verificar.
  const retryPayment = useCallback(
    (id: number, outcome: DemoOutcome) => {
      setOrders((cur) => cur.map((o) => (o.id === id ? { ...o, payment: "pendiente", demoOutcome: outcome } : o)));
      resolveLater(id, outcome);
    },
    [resolveLater],
  );

  // El cliente reporta una demora; al dueño le llega la notificación en Atención.
  const reportDelay = useCallback((id: number, simulated: boolean) => {
    const at = new Date().toISOString();
    setOrders((cur) => cur.map((o) => (o.id === id && !o.delayReport ? { ...o, delayReport: { at, simulated } } : o)));
  }, []);
  // El dueño responde: ofrece bonificación o explica que no hubo demora.
  const resolveDelay = useCallback((id: number, outcome: "bonificacion" | "sin_demora") => {
    const at = new Date().toISOString();
    setOrders((cur) => cur.map((o) => (o.id === id && o.delayReport ? { ...o, delayReport: { ...o.delayReport, resolution: { at, outcome } } } : o)));
  }, []);

  // Solo demo: agrega pedidos de meses anteriores (sin repetir los que ya están).
  const addSampleHistory = useCallback(() => {
    setOrders((cur) => [...cur, ...sampleHistory().filter((s) => !cur.some((o) => o.id === s.id))]);
  }, []);

  // Demo del dueño: agrega pedidos de otros clientes (inventados), una sola vez.
  const seedShop = useCallback(() => {
    setOrders((cur) => [...cur, ...seedShopOrders().filter((s) => !cur.some((o) => o.id === s.id))]);
  }, []);

  // Borra todos los pedidos (al salir de la demo, cada persona empieza de cero).
  const reset = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setOrders([]);
  }, []);

  return <Ctx.Provider value={{ orders, now, createOrder, retryPayment, notifyCustomer, reportDelay, resolveDelay, addSampleHistory, seedShop, reset }}>{children}</Ctx.Provider>;
}

export function useOrders(): OrdersState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useOrders debe usarse dentro de OrdersProvider");
  return v;
}
