import { useEffect, useState } from "react";
import { getProducts, Product } from "./products";

// Carga los productos y entrega un mapa por id (para carrito y pedidos).
export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [tries, setTries] = useState(0);

  useEffect(() => {
    let alive = true;
    setStatus("loading");
    getProducts()
      .then((p) => {
        if (alive) {
          setProducts(p);
          setStatus("ready");
        }
      })
      .catch(() => alive && setStatus("error"));
    return () => {
      alive = false;
    };
  }, [tries]);

  return { products, status, retry: () => setTries((n) => n + 1), byId: (id: string) => products.find((p) => p.id === id) };
}
