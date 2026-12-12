import { useEffect, useState } from "react";
import { fetchProducts } from "./cloud";
import { getProducts, Product } from "./products";
import { useSession } from "./session";

// Carga los productos y entrega un mapa por id (para carrito y pedidos).
export function useProducts() {
  const { session } = useSession();
  const cloud = !!session && !session.demo; // con cuenta real el catálogo sale de la nube; la demo usa datos locales
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [tries, setTries] = useState(0);

  useEffect(() => {
    let alive = true;
    setStatus("loading");
    (cloud ? fetchProducts() : getProducts())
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
  }, [tries, cloud]);

  return { products, status, retry: () => setTries((n) => n + 1), byId: (id: string) => products.find((p) => p.id === id) };
}
