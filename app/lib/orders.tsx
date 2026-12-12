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
};

type NewOrder = Pick<Order, "items" | "subtotal" | "shipping" | "total" | "demoOutcome">;

type OrdersState = {
  orders: Order[];
  createOrder: (data: NewOrder) => Order;
  retryPayment: (id: number, outcome: DemoOutcome) => void;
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

  return <Ctx.Provider value={{ orders, createOrder, retryPayment }}>{children}</Ctx.Provider>;
}

export function useOrders(): OrdersState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useOrders debe usarse dentro de OrdersProvider");
  return v;
}
