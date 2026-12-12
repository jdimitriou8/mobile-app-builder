import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react";

// Todo SIMULADO: el pago no se cobra ni se verifica con ningún banco real.
export type PaymentStatus = "pendiente" | "verificado" | "rechazado";
export type DemoOutcome = "valido" | "monto_distinto";

export type OrderItem = { productId: string; name: string; emoji: string; qty: number; unitPrice: number };
export type Order = {
  id: number;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  payment: PaymentStatus;
  demoOutcome: DemoOutcome;
  createdAt: string;
  deliveredAt?: string; // fecha de entrega; lo asignará el seguimiento automático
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

// Pedidos de ejemplo de meses anteriores, solo para probar la lista con historial largo.
export function sampleHistory(now: Date = new Date()): Order[] {
  const daysAgo = (n: number) => new Date(now.getTime() - n * 86400000).toISOString();
  const mk = (id: number, days: number, name: string, emoji: string, qty: number, unit: number, payment: PaymentStatus, delivered: boolean): Order => {
    const subtotal = qty * unit;
    return { id, items: [{ productId: `ej-${id}`, name, emoji, qty, unitPrice: unit }], subtotal, shipping: 5, total: subtotal + 5, payment, demoOutcome: payment === "rechazado" ? "monto_distinto" : "valido", createdAt: daysAgo(days), deliveredAt: delivered ? daysAgo(days - 3) : undefined };
  };
  return [
    mk(1001, 150, "Whey Protein 2lb", "🥛", 1, 42, "verificado", true),
    mk(1008, 120, "Creatina Monohidrato 300g", "⚡", 2, 24, "verificado", true),
    mk(1015, 95, "Mass Gainer 5lb", "🍌", 1, 48, "rechazado", false),
    mk(1022, 70, "Pre-entreno Explosivo", "🔥", 1, 30, "verificado", true),
    mk(1030, 45, "Proteína Isolate 2lb", "💪", 1, 55, "verificado", true),
    mk(1036, 30, "Whey Protein 2lb", "🥛", 5, 38, "verificado", true),
    mk(1041, 14, "Creatina Monohidrato 300g", "⚡", 1, 24, "rechazado", false),
    mk(1046, 6, "Pre-entreno Explosivo", "🔥", 2, 30, "verificado", true),
  ];
}

type NewOrder = Pick<Order, "items" | "subtotal" | "shipping" | "total" | "demoOutcome">;

type OrdersState = {
  orders: Order[];
  createOrder: (data: NewOrder) => Order;
  retryPayment: (id: number, outcome: DemoOutcome) => void;
  addSampleHistory: () => void;
  reset: () => void;
};

const KEY = "supplefit.orders";
const FIRST_ID = 1050;
const VERIFY_DELAY_MS = 1500;
const Ctx = createContext<OrdersState | null>(null);

// Resultado de la verificación automática simulada del comprobante.
export function verify(outcome: DemoOutcome): PaymentStatus {
  return outcome === "valido" ? "verificado" : "rechazado";
}

export function statusLabel(payment: PaymentStatus): string {
  return { pendiente: "Verificando pago…", verificado: "Pago verificado", rechazado: "Pago rechazado" }[payment];
}

// Etiqueta del pedido completo: si ya se entregó, lo dice.
export function orderStatusLabel(o: Order): string {
  return o.deliveredAt && o.payment !== "rechazado" ? "Entregado" : statusLabel(o.payment);
}

export function OrdersProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loaded, setLoaded] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const resolveLater = useCallback((id: number, outcome: DemoOutcome) => {
    const t = setTimeout(() => {
      setOrders((cur) => cur.map((o) => (o.id === id && o.payment === "pendiente" ? { ...o, payment: verify(outcome) } : o)));
    }, VERIFY_DELAY_MS);
    timers.current.push(t);
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw) as Order[];
        setOrders(saved);
        // Si la app se cerró mientras se verificaba, se resuelve al volver.
        saved.filter((o) => o.payment === "pendiente").forEach((o) => resolveLater(o.id, o.demoOutcome));
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, [resolveLater]);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(KEY, JSON.stringify(orders)).catch(() => {});
  }, [orders, loaded]);

  const createOrder = useCallback(
    (data: NewOrder): Order => {
      const id = Math.max(FIRST_ID - 1, ...orders.map((o) => o.id)) + 1;
      const order: Order = { ...data, id, payment: "pendiente", createdAt: new Date().toISOString() };
      setOrders((cur) => [order, ...cur]);
      resolveLater(id, data.demoOutcome);
      return order;
    },
    [orders, resolveLater],
  );

  // Simula subir un comprobante nuevo tras un rechazo; se vuelve a verificar.
  const retryPayment = useCallback(
    (id: number, outcome: DemoOutcome) => {
      setOrders((cur) => cur.map((o) => (o.id === id ? { ...o, payment: "pendiente", demoOutcome: outcome } : o)));
      resolveLater(id, outcome);
    },
    [resolveLater],
  );

  // Solo demo: agrega pedidos de meses anteriores (sin repetir los que ya están).
  const addSampleHistory = useCallback(() => {
    setOrders((cur) => [...cur, ...sampleHistory().filter((s) => !cur.some((o) => o.id === s.id))]);
  }, []);

  // Borra todos los pedidos (al salir de la demo, cada persona empieza de cero).
  const reset = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setOrders([]);
  }, []);

  return <Ctx.Provider value={{ orders, createOrder, retryPayment, addSampleHistory, reset }}>{children}</Ctx.Provider>;
}

export function useOrders(): OrdersState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useOrders debe usarse dentro de OrdersProvider");
  return v;
}
