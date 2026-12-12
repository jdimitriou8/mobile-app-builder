// Mapa satelital SIMULADO: posiciones de ejemplo dentro de un dibujo de 400 × 260.
export type Point = { x: number; y: number };

export const MAP_W = 400;
export const MAP_H = 260;
export const BODEGA: Point = { x: 55, y: 205 };
const DESTS: Point[] = [
  { x: 300, y: 70 },
  { x: 230, y: 150 },
  { x: 340, y: 190 },
  { x: 140, y: 60 },
  { x: 260, y: 40 },
];

// Destino de ejemplo según el número de pedido.
export function destFor(id: number): Point {
  const base = DESTS[Math.abs(id) % DESTS.length];
  // Pequeño desplazamiento por pedido para que los puntos no queden uno encima de otro.
  return { x: base.x + ((id * 37) % 23) - 11, y: base.y + ((id * 53) % 19) - 9 };
}

// Punto de control de la curva de la ruta.
export function control(d: Point): Point {
  return { x: (BODEGA.x + d.x) / 2 - 20, y: Math.min(BODEGA.y, d.y) - 45 };
}

// Punto de la ruta bodega → destino; t va de 0 (bodega) a 1 (destino).
export function routePoint(d: Point, t: number): Point {
  const c = control(d);
  const k = Math.min(1, Math.max(0, t));
  const u = 1 - k;
  return { x: u * u * BODEGA.x + 2 * u * k * c.x + k * k * d.x, y: u * u * BODEGA.y + 2 * u * k * c.y + k * k * d.y };
}

// Posición del camión (0 a 1) según la etapa; null si todavía no sale de la bodega.
export function truckProgress(stage: number, elapsedInStageMs: number, stageMs: number): number | null {
  const frac = Math.min(1, Math.max(0, elapsedInStageMs / stageMs));
  if (stage === 3) return 0.05 + 0.15 * frac;
  if (stage === 4) return 0.2 + 0.7 * frac;
  if (stage >= 5) return 1;
  return null;
}
