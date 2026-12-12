import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from "react";
import { clampQty } from "./pricing";
import { DEFAULT_SHIPPING, ShippingMethod } from "./shipping";

export type CartItem = { productId: string; qty: number };

type CartState = {
  items: CartItem[];
  count: number;
  shipping: ShippingMethod;
  setShipping: (m: ShippingMethod) => void;
  add: (productId: string, qty: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

const KEY = "supplefit.cart";
const SHIP_KEY = "supplefit.shipping";
const Ctx = createContext<CartState | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [shipping, setShipping] = useState<ShippingMethod>(DEFAULT_SHIPPING);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setItems(JSON.parse(raw) as CartItem[]);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(SHIP_KEY).then((v) => (v === "servientrega" || v === "local") && setShipping(v)).catch(() => {});
  }, []);
  useEffect(() => {
    if (loaded) AsyncStorage.setItem(SHIP_KEY, shipping).catch(() => {});
  }, [shipping, loaded]);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(KEY, JSON.stringify(items)).catch(() => {});
  }, [items, loaded]);

  const add = useCallback((productId: string, qty: number) => {
    setItems((cur) => {
      const found = cur.find((i) => i.productId === productId);
      if (found) return cur.map((i) => (i.productId === productId ? { ...i, qty: clampQty(i.qty + qty) } : i));
      return [...cur, { productId, qty: clampQty(qty) }];
    });
  }, []);
  const setQty = useCallback((productId: string, qty: number) => setItems((cur) => cur.map((i) => (i.productId === productId ? { ...i, qty: clampQty(qty) } : i))), []);
  const remove = useCallback((productId: string) => setItems((cur) => cur.filter((i) => i.productId !== productId)), []);
  const clear = useCallback(() => setItems([]), []);

  const count = items.reduce((n, i) => n + i.qty, 0);
  return <Ctx.Provider value={{ items, count, shipping, setShipping, add, setQty, remove, clear }}>{children}</Ctx.Provider>;
}

export function useCart(): CartState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCart debe usarse dentro de CartProvider");
  return v;
}
