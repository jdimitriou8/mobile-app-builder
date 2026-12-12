// Números de contacto de EJEMPLO (inventados; no son de nadie real).
export const SHOP_PHONE = "+593 99 000 0000";
export function customerPhone(id: number): string {
  return `+593 98 000 ${String(id % 10000).padStart(4, "0")}`;
}
