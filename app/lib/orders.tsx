import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from "react";
import { fetchOrders, rowToOrder, rpc } from "./cloud";
import { sampleHistory, seedShopOrders } from "./demoData";
import { Channel, DemoOutcome, normalizeOrder, Order, OrderItem } from "./orderLogic";
import { useSession } from "./session";
import { ShippingMethod } from "./shipping";
import { advance } from "./tracking";

export * from "./orderLogic";

// Datos de un pedido nuevo. En la nube solo se usan producto, cantidad y envío: los precios los calcula la base de datos.
export type NewOrder = { items: OrderItem[]; subtotal: number; shipping: number; shippingMethod: ShippingMethod; total: number; demoOutcome: DemoOutcome };

type OrdersState = {
  orders: Order[];
  now: number; // reloj de la app (se actualiza cada segundo)
  cloud: boolean; // true con cuenta real (datos en Supabase); false en modo demostración (datos locales)
  syncError: boolean; // true si la última sincronización con la nube falló
  refresh: () => Promise<void>;
  createOrder: (data: NewOrder) => Promise<Order>;
  retryPayment: (id: number, outcome: DemoOutcome) => Promise<void>;
  notifyCustomer: (id: number, channel: Channel) => Promise<void>;
  reportDelay: (id: number, simulated: boolean) => Promise<void>;
  resolveDelay: (id: number, outcome: "bonificacion" | "sin_demora") => Promise<void>;
  addSampleHistory: () => void;
  seedShop: () => void;
  reset: () => void;
};

const KEY = "supplefit.orders";
const FIRST_ID = 1050;
const VERIFY_DELAY_MS = 1500; // verificación de pago SIMULADA
const POLL_MS = 8000; // cada cuánto se actualizan los datos de la nube
const Ctx = createContext<OrdersState | null>(null);

export function OrdersProvider({ children }: { children: ReactNode }) {
  const { session } = useSession();
  const cloud = !!session && !session.demo; // solo una cuenta REAL usa la nube; la demo nunca
  const userId = session?.id;
  const [orders, setOrders] = useState<Order[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [syncError, setSyncError] = useState(false);
  const dataMode = useRef<"local" | "cloud" | null>(null); // de dónde vienen los pedidos que hay en pantalla
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const scheduled = useRef<Set<number>>(new Set());

  // ---------- Modo demostración (local) ----------
  const resolveLocal = useCallback((id: number, outcome: DemoOutcome) => {
    const t = setTimeout(() => {
      const at = new Date().toISOString();
      setOrders((cur) =>
        cur.map((o) => {
          if (o.id !== id || o.payment !== "pendiente") return o;
          return outcome === "valido"
            ? { ...o, payment: "verificado", verifiedAt: at, events: [...o.events, { kind: "pago_verificado", at }] }
            : { ...o, payment: "rechazado", events: [...o.events, { kind: "pago_rechazado", at }], notices: [...(o.notices ?? []), { at, channel: "app", auto: true }] };
        }),
      );
    }, VERIFY_DELAY_MS);
    timers.current.push(t);
  }, []);

  // ---------- Nube ----------
  const refresh = useCallback(async () => {
    if (!cloud) return;
    try {
      const list = await fetchOrders(userId);
      dataMode.current = "cloud";
      setOrders(list);
      setSyncError(false);
      // Verificación de pago SIMULADA: los pedidos propios pendientes se revisan solos (también si se cerró la app).
      list.filter((o) => o.mine && o.payment === "pendiente" && !scheduled.current.has(o.id)).forEach((o) => {
        scheduled.current.add(o.id);
        const t = setTimeout(() => {
          rpc("resolver_pago", { p_order_id: o.id })
            .catch(() => {})
            .finally(() => {
              scheduled.current.delete(o.id);
              refresh();
            });
        }, VERIFY_DELAY_MS);
        timers.current.push(t);
      });
    } catch {
      setSyncError(true);
    }
  }, [cloud, userId]);

  // Carga inicial y cada vez que cambia el modo (demo ⇄ cuenta real) o la cuenta.
  useEffect(() => {
    let alive = true;
    dataMode.current = null; // mientras carga, nada se guarda en el almacenamiento local
    setOrders([]);
    setSyncError(false);
    scheduled.current.clear();
    if (cloud) {
      refresh();
      const poll = setInterval(refresh, POLL_MS);
      return () => {
        alive = false;
        clearInterval(poll);
        timers.current.forEach(clearTimeout);
        timers.current = [];
      };
    }
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!alive) return;
        const saved = raw ? (JSON.parse(raw) as Order[]).map(normalizeOrder) : [];
        dataMode.current = "local";
        setOrders(saved);
        saved.filter((o) => o.payment === "pendiente" && o.mine).forEach((o) => resolveLocal(o.id, o.demoOutcome));
      })
      .catch(() => {
        dataMode.current = "local";
      });
    return () => {
      alive = false;
      timers.current.forEach(clearTimeout);
      timers.current = [];
    };
  }, [cloud, userId, refresh, resolveLocal]);

  // Solo el modo demostración guarda en el dispositivo; los datos de la nube nunca se copian ahí.
  useEffect(() => {
    if (!cloud && dataMode.current === "local") AsyncStorage.setItem(KEY, JSON.stringify(orders)).catch(() => {});
  }, [orders, cloud]);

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
    async (data: NewOrder): Promise<Order> => {
      if (cloud) {
        const row = await rpc("crear_pedido", { p_items: data.items.map((i) => ({ productId: i.productId, qty: i.qty })), p_shipping: data.shippingMethod, p_outcome: data.demoOutcome });
        const order = rowToOrder(row as never, userId);
        await refresh();
        return order;
      }
      const id = Math.max(FIRST_ID - 1, ...orders.filter((o) => o.mine).map((o) => o.id)) + 1;
      const createdAt = new Date().toISOString();
      const order: Order = { ...data, id, customer: "Cliente de prueba", mine: true, payment: "pendiente", createdAt, events: [{ kind: "recibido", at: createdAt }] };
      setOrders((cur) => [order, ...cur]);
      resolveLocal(id, data.demoOutcome);
      return order;
    },
    [cloud, userId, orders, refresh, resolveLocal],
  );

  // Simula subir un comprobante nuevo tras un rechazo; se vuelve a verificar.
  const retryPayment = useCallback(
    async (id: number, outcome: DemoOutcome) => {
      if (cloud) {
        await rpc("reenviar_comprobante", { p_order_id: id, p_outcome: outcome });
        await refresh(); // el pedido queda pendiente y se revisa solo
        return;
      }
      setOrders((cur) => cur.map((o) => (o.id === id ? { ...o, payment: "pendiente", demoOutcome: outcome } : o)));
      resolveLocal(id, outcome);
    },
    [cloud, refresh, resolveLocal],
  );

  // El dueño avisa al cliente por un canal (SIMULADO: no se envía ningún mensaje real).
  const notifyCustomer = useCallback(
    async (id: number, channel: Channel) => {
      if (cloud) {
        await rpc("avisar_cliente", { p_order_id: id, p_channel: channel });
        await refresh();
        return;
      }
      const at = new Date().toISOString();
      setOrders((cur) => cur.map((o) => (o.id === id ? { ...o, notices: [...(o.notices ?? []), { at, channel, auto: false, kind: "pago" }] } : o)));
    },
    [cloud, refresh],
  );

  // El cliente reporta una demora; al dueño le llega la notificación en Atención.
  const reportDelay = useCallback(
    async (id: number, simulated: boolean) => {
      if (cloud) {
        await rpc("reportar_demora", { p_order_id: id, p_simulated: simulated });
        await refresh();
        return;
      }
      const at = new Date().toISOString();
      setOrders((cur) => cur.map((o) => (o.id === id && !o.delayReport ? { ...o, delayReport: { at, simulated } } : o)));
    },
    [cloud, refresh],
  );

  // El dueño responde: ofrece bonificación o explica que no hubo demora.
  const resolveDelay = useCallback(
    async (id: number, outcome: "bonificacion" | "sin_demora") => {
      if (cloud) {
        await rpc("responder_demora", { p_order_id: id, p_outcome: outcome });
        await refresh();
        return;
      }
      const at = new Date().toISOString();
      setOrders((cur) => cur.map((o) => (o.id === id && o.delayReport ? { ...o, delayReport: { ...o.delayReport, resolution: { at, outcome } } } : o)));
    },
    [cloud, refresh],
  );

  // Solo demo: ejemplos de pedidos (en la nube no hacen nada).
  const addSampleHistory = useCallback(() => {
    if (cloud) return;
    setOrders((cur) => [...cur, ...sampleHistory().filter((s) => !cur.some((o) => o.id === s.id))]);
  }, [cloud]);
  const seedShop = useCallback(() => {
    if (cloud) return;
    setOrders((cur) => [...cur, ...seedShopOrders().filter((s) => !cur.some((o) => o.id === s.id))]);
  }, [cloud]);

  // Al salir de la demo se borran los pedidos de ejemplo del dispositivo. Con cuenta real solo se vacía la pantalla (los datos siguen en la nube).
  const reset = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setOrders([]);
  }, []);

  return <Ctx.Provider value={{ orders, now, cloud, syncError, refresh, createOrder, retryPayment, notifyCustomer, reportDelay, resolveDelay, addSampleHistory, seedShop, reset }}>{children}</Ctx.Provider>;
}

export function useOrders(): OrdersState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useOrders debe usarse dentro de OrdersProvider");
  return v;
}
