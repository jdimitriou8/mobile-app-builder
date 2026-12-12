import type { Order } from "./orders";
import type { Product } from "./products";
import type { Question } from "./questions";
import { getSupabase } from "./supabase";
import { advance, OrderEvent } from "./tracking";

// Capa de acceso a la nube (Supabase). SOLO se usa con una cuenta real: el modo demostración nunca la llama.
// Todo cambio pasa por funciones de la base de datos que revisan quién eres (ver supabase/nube.sql).

type Row = Record<string, any>;

function fail(error: { message?: string } | null): never {
  throw new Error(error?.message || "Error de conexión");
}

export function rowToOrder(r: Row, myId: string | undefined, nowMs: number = Date.now()): Order {
  const events: OrderEvent[] = [{ kind: "recibido", at: r.created_at }];
  if (r.verified_at) events.push({ kind: "pago_verificado", at: r.verified_at });
  if (r.rejected_at) events.push({ kind: "pago_rechazado", at: r.rejected_at });
  const order: Order = {
    id: Number(r.id),
    customer: r.profiles?.nombre || r.customer || "Cliente",
    mine: r.user_id === myId,
    cloud: true,
    phone: r.profiles?.telefono || r.customer_phone || "", // el teléfono actual del perfil; si no hay, el que tenía al pedir
    items: (r.items ?? []).map((i: Row) => ({ productId: i.productId, name: i.name, emoji: i.emoji, qty: Number(i.qty), unitPrice: Number(i.unitPrice) })),
    subtotal: Number(r.subtotal),
    shipping: Number(r.shipping),
    shippingMethod: r.shipping_method,
    total: Number(r.total),
    payment: r.payment,
    demoOutcome: r.demo_outcome,
    createdAt: r.created_at,
    verifiedAt: r.verified_at ?? undefined,
    notices: r.notices ?? [],
    delayReport: r.delay_report ?? undefined,
    events,
  };
  return advance(order, nowMs); // el avance por etapas se calcula con la hora del pago verificado
}

export function rowToQuestion(r: Row): Question {
  return { id: Number(r.id), text: r.text, at: r.created_at, customer: r.customer || "Cliente", phone: r.phone || "", reason: r.reason, status: r.status, handledAt: r.handled_at ?? undefined, answer: r.answer ?? undefined };
}

export function rowToProduct(r: Row): Product {
  return {
    id: r.id, name: r.name, category: r.category, emoji: r.emoji, shortDescription: r.short_description, presentation: r.presentation,
    servings: Number(r.servings), servingSize: r.serving_size, purpose: r.purpose, audience: r.audience, nutrition: r.nutrition,
    ingredients: r.ingredients, lactose: r.lactose, allergens: r.allergens, usage: r.usage, warning: r.warning ?? undefined,
    price: Number(r.price), wholesalePrice: Number(r.wholesale_price), wholesaleMinQty: Number(r.wholesale_min_qty),
  };
}

export async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await getSupabase().from("products").select("*").order("name");
  if (error) fail(error);
  return (data ?? []).map(rowToProduct);
}

export async function fetchOrders(myId: string | undefined): Promise<Order[]> {
  const { data, error } = await getSupabase().from("orders").select("*, profiles(nombre, telefono)").order("created_at", { ascending: false }).limit(300);
  if (error) fail(error);
  return (data ?? []).map((r) => rowToOrder(r, myId));
}

export async function rpc<T = Row>(name: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await getSupabase().rpc(name, args);
  if (error) fail(error);
  return data as T;
}

export async function fetchQuestions(): Promise<Question[]> {
  const { data, error } = await getSupabase().from("questions").select("*").order("created_at", { ascending: false }).limit(300);
  if (error) fail(error);
  return (data ?? []).map(rowToQuestion);
}
