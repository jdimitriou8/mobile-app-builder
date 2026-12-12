// Seguimiento AUTOMÁTICO del pedido (simulado). Nadie cambia estados a mano:
// cuando el pago se verifica, el pedido avanza solo cada STAGE_MS.
export const STAGE_MS = 20_000; // en la demo cada paso tarda 20 segundos para poder verlo

export type EventKind = "recibido" | "pago_verificado" | "pago_rechazado" | "preparando" | "enviado" | "en_camino" | "entregado";
export type OrderEvent = { kind: EventKind; at: string };

export const STAGES: { kind: EventKind; label: string; short: string }[] = [
  { kind: "recibido", label: "Pedido recibido", short: "Recibido" },
  { kind: "pago_verificado", label: "Pago verificado", short: "Pago verificado" },
  { kind: "preparando", label: "Preparando tu pedido", short: "Preparando" },
  { kind: "enviado", label: "Enviado", short: "Enviado" },
  { kind: "en_camino", label: "En camino", short: "En camino" },
  { kind: "entregado", label: "Entregado", short: "Entregado" },
];
export const LAST_STAGE = STAGES.length - 1;

export type Trackable = {
  id: number;
  payment: "pendiente" | "verificado" | "rechazado";
  verifiedAt?: string;
  events: OrderEvent[];
  guide?: string;
  shippingMethod?: "servientrega" | "local";
  deliveredAt?: string;
};

// Etapa actual (0 a 5) según los eventos registrados.
export function stageIndex(events: OrderEvent[]): number {
  let max = 0;
  for (const e of events) {
    const i = STAGES.findIndex((s) => s.kind === e.kind);
    if (i > max) max = i;
  }
  return max;
}

// Etapa que le corresponde a un pedido verificado en `verifiedAtMs` al momento `nowMs`.
export function dueStage(verifiedAtMs: number, nowMs: number): number {
  const elapsed = Math.max(0, nowMs - verifiedAtMs);
  return Math.min(LAST_STAGE, 1 + Math.floor(elapsed / STAGE_MS));
}

// Guía de envío de ejemplo (simulada).
export function guideFor(id: number): string {
  return `SERV-${880000 + id}`;
}

// Hora (ISO) en que se alcanzó una etapa, si ya ocurrió.
export function stageTime(o: Pick<Trackable, "events">, stage: number): string | undefined {
  return o.events.find((e) => e.kind === STAGES[stage].kind)?.at;
}

// Hace avanzar un pedido verificado hasta la etapa que ya le toca. Si no hay cambios, devuelve el mismo objeto.
export function advance<T extends Trackable>(o: T, nowMs: number): T {
  if (o.payment !== "verificado" || !o.verifiedAt) return o;
  const verifiedMs = new Date(o.verifiedAt).getTime();
  if (Number.isNaN(verifiedMs)) return o;
  const current = stageIndex(o.events);
  const due = dueStage(verifiedMs, nowMs);
  if (due <= current) return o;
  const added: OrderEvent[] = [];
  for (let k = current + 1; k <= due; k++) added.push({ kind: STAGES[k].kind, at: new Date(verifiedMs + (k - 1) * STAGE_MS).toISOString() });
  return {
    ...o,
    events: [...o.events, ...added],
    guide: due >= 3 && !o.guide && o.shippingMethod !== "local" ? guideFor(o.id) : o.guide,
    deliveredAt: due === LAST_STAGE ? added[added.length - 1].at : o.deliveredAt,
  };
}
