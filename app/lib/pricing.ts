import { Product } from "./products";
import { DEFAULT_SHIPPING, ShippingMethod, shippingCost } from "./shipping";

export const MAX_QTY = 99;

export type Line = { product: Product; qty: number };

// Precio por unidad: si llevas la cantidad mínima, se aplica el precio por mayor.
export function unitPrice(product: Product, qty: number): number {
  return qty >= product.wholesaleMinQty ? product.wholesalePrice : product.price;
}

export function lineTotal(product: Product, qty: number): number {
  return unitPrice(product, qty) * qty;
}

export function clampQty(qty: number): number {
  if (!Number.isFinite(qty)) return 1;
  return Math.min(MAX_QTY, Math.max(1, Math.floor(qty)));
}

export function cartTotals(lines: Line[], method: ShippingMethod = DEFAULT_SHIPPING): { subtotal: number; shipping: number; total: number } {
  const subtotal = lines.reduce((sum, l) => sum + lineTotal(l.product, l.qty), 0);
  const shipping = lines.length > 0 ? shippingCost(method) : 0;
  return { subtotal, shipping, total: subtotal + shipping };
}
