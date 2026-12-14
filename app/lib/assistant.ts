import { SHOP_PHONE } from "./contact";
import { DELAY_PROMISE } from "./shipping";
import { highlights, Product } from "./products";

// Asistente SIMULADO: responde con reglas sencillas (no usa inteligencia artificial real ni servicios externos).
// Más adelante se puede cambiar por una IA real sin tocar las pantallas.
export const MAX_USER_MESSAGES = 12; // límite de la demo para controlar costos cuando haya IA real

export type Reply = {
  text: string;
  productIds: string[]; // productos que se muestran como botones
  handoff: boolean; // true si no supo responder o piden hablar con la tienda → pasa a "Atención" del dueño
  reason?: "sin_respuesta" | "pidio_contacto";
};

export type OrderInfo = { id: number; status: string } | null;

export function normalize(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}
// Preguntas sobre envíos: se revisan ANTES que los precios ("cuánto cuesta enviar..." no es una pregunta por productos).
export const SHIPPING_WORDS = ["envio", "enviar", "enviarlo", "enviarme", "envian", "envien", "mandar", "mandan", "entrega", "entregan", "demora", "cuanto tarda", "cuanto se demora", "servientrega", "despacho", "cuando llega", "dias habiles", "domicilio", "repartidor", "delivery", "flete"];
const OTHER_PLACES = ["pichincha", "quito", "cuenca", "manta", "loja", "ambato", "machala", "provincia", "sierra", "oriente", "galapagos", "otra ciudad"];
// Preguntas por riesgos o efectos en la salud: NO se recomienda ningún producto; solo una advertencia general y prudente.
export const RISK_WORDS = ["riesgo", "peligro", "efectos secundarios", "efecto secundario", "hace dano", "hace mal", "es malo", "es seguro", "seguro tomar", "sobredosis", "exceso", "contraindic"];
export const RISK_REPLY = "⚠️ Aviso general (no es consejo médico): usa cualquier suplemento solo según la dosis de la etiqueta y no la excedas. Tomar de más puede hacer daño. En particular, los productos con cafeína (como los pre-entrenos) en exceso pueden causar insomnio, nerviosismo, palpitaciones o taquicardia y subir la presión; evítalos si eres sensible a la cafeína, estás embarazada o tienes problemas del corazón.\n\nLo más prudente es consultar a un médico o nutricionista antes de usarlos, sobre todo si tienes alguna condición de salud o tomas medicamentos.";
const has = (t: string, words: string[]) => words.some((w) => t.includes(w));

const KEYS: Record<string, string[]> = {
  "whey-2lb": ["whey", "wey"],
  "isolate-2lb": ["isolate", "isolat", "aislada"],
  "mass-gainer-5lb": ["mass", "gainer", "ganador"],
  "creatina-300g": ["creatina"],
  "pre-explosivo": ["pre entreno", "preentreno", "pre workout", "explosivo", "pre "],
  "bcaa-300g": ["bcaa", "aminoacido"],
  "glutamina-300g": ["glutamina"],
  "multivitaminico-60": ["multivitaminico", "multivitamina", "vitamina"],
  "omega3-90": ["omega"],
  "barras-proteina-12": ["barra"],
};

function mentioned(t: string, products: Product[]): Product[] {
  const padded = `${t} `;
  return products.filter((p) => (KEYS[p.id] ?? []).some((k) => padded.includes(k)));
}

const pick = (products: Product[], ids: string[]) => ids.map((id) => products.find((p) => p.id === id)).filter(Boolean) as Product[];
const line = (p: Product) => `• ${p.name}: $${p.price} (por mayor $${p.wholesalePrice} desde ${p.wholesaleMinQty} u.)`;

function ok(text: string, ps: Product[] = []): Reply {
  return { text, productIds: ps.map((p) => p.id), handoff: false };
}

export function reply(input: string, products: Product[], lastOrder: OrderInfo): Reply {
  const t = normalize(input);
  const found = mentioned(t, products);
  const one = found.length === 1 ? found[0] : null;

  // Temas de salud: no se responde, se pasa a la tienda.
  if (has(t, ["embaraz", "lactando", "medicamento", "enfermedad", "diabet", "hipertens", "rinon", "higado", "menor de edad", "tengo " + "presion"])) {
    return { text: `Para temas de salud lo mejor es consultar con tu médico. Ya avisé a la tienda para que te contacte (${SHOP_PHONE}, número de ejemplo).`, productIds: [], handoff: true, reason: "sin_respuesta" };
  }
  if (has(t, ["hablar con", "asesor", "persona real", "humano", "llamar", "llamen", "contactar", "reclamo", "queja"])) {
    return { text: `Claro, avisé a la tienda para que te contacte por teléfono o WhatsApp. También puedes escribir al ${SHOP_PHONE} (número de ejemplo).`, productIds: [], handoff: true, reason: "pidio_contacto" };
  }
  if (has(t, RISK_WORDS)) {
    return { text: RISK_REPLY, productIds: [], handoff: false };
  }
  if (has(t, ["mi pedido", "mis pedidos", "donde esta", "estado de", "ya llego", "rastrear", "seguimiento"])) {
    return lastOrder
      ? ok(`Tu pedido #${lastOrder.id} está: ${lastOrder.status}. Puedes ver el detalle y el mapa en la pestaña Pedidos.`)
      : ok("Aún no tienes pedidos. Cuando hagas uno, aquí podré decirte por dónde va.");
  }
  if (has(t, SHIPPING_WORDS)) {
    const outside = OTHER_PLACES.some((w) => t.includes(w));
    const where = outside ? "\n\nPara fuera de Guayaquil (por ejemplo Pichincha) usa Servientrega; el repartidor local solo llega en Guayaquil. En este prototipo el costo de Servientrega es el mismo ($5) para cualquier provincia (dato de ejemplo)." : "";
    return ok(`Tienes dos opciones de envío:\n• Servientrega: $5, entrega estimada 1 a 2 días hábiles.\n• Repartidor local (Guayaquil): $7, entrega estimada 1 día.${where}\n\nLo eliges una sola vez, al final, en el pago, y el total se calcula solo. Cuando tu pago se verifica, el pedido avanza solo: preparando, enviado, en camino y entregado.\n\n${DELAY_PROMISE}`);
  }
  if (has(t, ["lactosa", "alergi", "intoleran", "soya", "gluten"])) {
    const list = one ? [one] : products;
    return ok(list.map((p) => `• ${p.name}: ${p.lactose} ${p.allergens}`).join("\n") + "\n\nSon datos de ejemplo del prototipo; confirma siempre en la etiqueta del producto.", list);
  }
  if (has(t, ["precio", "cuanto cuesta", "cuanto vale", "cuesta", "vale", "mayor", "mayoreo", "distribuidor", "gimnasio", "descuento", "oferta", "promo"])) {
    const list = one ? [one] : products;
    return ok(`Estos son los precios (ejemplo):\n${list.map(line).join("\n")}\n\nSi compras por mayor, el precio baja desde la cantidad indicada.`, list);
  }
  if (has(t, ["como tomo", "como se toma", "como lo tomo", "como usar", "como uso", "dosis", "cuando tomar", "cuando tomo", "modo de uso", "porcion", "cuantos scoop", "preparo", "preparar"])) {
    if (one) return ok(`${one.name}: ${one.usage}${one.warning ? `\n\n⚠️ ${one.warning}` : ""}`, [one]);
    return ok("Dime de qué producto quieres saber (whey, isolate, mass gainer, creatina o pre-entreno) y te explico cómo tomarlo.");
  }
  if (has(t, ["pago", "pagar", "transferencia", "comprobante", "deposito", "tarjeta", "efectivo"])) {
    return ok("El pago es por transferencia: haz tu pedido, adjunta el comprobante y lo verificamos automáticamente. Si el monto no coincide, te avisamos para que subas uno nuevo. (En el prototipo la verificación es simulada.)");
  }
  if (has(t, ["masa", "musculo", "volumen", "subir de peso", "aumentar", "engordar", "hipertrofia"])) {
    const ps = pick(products, ["whey-2lb", "mass-gainer-5lb"]);
    return ok("Para ganar masa muscular te sugiero:\n• Whey Protein: proteína de rápida absorción para recuperar después de entrenar.\n• Mass Gainer: si te cuesta subir de peso, suma calorías extra.\nPuedes sumar creatina para más fuerza.", ps);
  }
  if (has(t, ["bajar", "definir", "definicion", "adelgaz", "quemar", "grasa", "dieta", "cortar", "peso"])) {
    const ps = pick(products, ["isolate-2lb"]);
    return ok("Para definir o cuidar el peso te sugiero la Proteína Isolate: aporta mucha proteína con muy poca grasa y azúcar. Lo importante sigue siendo tu alimentación y entrenamiento.", ps);
  }
  if (has(t, ["energia", "cansad", "animo", "enfoque", "cafeina", "antes de entrenar", "pre entreno", "preentreno"])) {
    const ps = pick(products, ["pre-explosivo"]);
    return ok("Para tener energía y enfoque antes de entrenar te sugiero el Pre-entreno Explosivo. Lleva cafeína: no lo tomes tarde en la noche.", ps);
  }
  if (has(t, ["fuerza", "rendimiento", "creatina", "potencia"])) {
    const ps = pick(products, ["creatina-300g"]);
    return ok("Para fuerza y rendimiento la creatina monohidrato es de las más conocidas. Se toma todos los días, sin necesidad de ciclos.", ps);
  }
  if (has(t, ["principiante", "empiezo", "empezar", "recomienda", "recomendar", "que me sirve", "cual compro", "cual es mejor", "sugerencia"])) {
    const ps = pick(products, ["whey-2lb", "creatina-300g"]);
    return ok("Para empezar, lo más común es Whey Protein (para recuperar) y Creatina (para fuerza). Si me cuentas tu objetivo (ganar músculo, definir, energía) te doy una opción más precisa.", ps);
  }
  if (one) {
    const h = highlights(one).join(" · ");
    return ok(`${one.emoji} ${one.name} (${one.presentation}) — $${one.price}.\n${one.purpose}${h ? `\n${h}` : ""}`, [one]);
  }
  if (found.length > 1) return ok(`Esto tenemos:\n${found.map(line).join("\n")}`, found);
  if (has(t, ["gracias", "listo", "perfecto", "ok"])) return ok("¡Con gusto! Si necesitas algo más, aquí estoy. 💪");
  if (has(t, ["hola", "buenas", "buenos dias", "buenas tardes", "buenas noches", "hey"])) return ok("¡Hola! Soy el asistente de SUPPLEFIT. Pregúntame por productos, precios, cómo tomarlos, envíos o pídeme una recomendación.");

  return { text: `No sé responder esa pregunta. Voy a contactar a la tienda para que te respondan (${SHOP_PHONE}, número de ejemplo); queda registrada en su sección de Atención. Mientras tanto, puedo ayudarte con productos, precios, envíos y recomendaciones.`, productIds: [], handoff: true, reason: "sin_respuesta" };
}
