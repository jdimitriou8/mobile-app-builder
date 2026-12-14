// Datos FICTICIOS de productos (valores nutricionales y textos de ejemplo).
// Antes del lanzamiento deben reemplazarse con la información real de cada etiqueta.
// Más adelante vendrán de la base de datos (Supabase).
export type Category = "Proteínas" | "Creatinas" | "Pre-entrenos" | "Aminoácidos" | "Vitaminas" | "Snacks";

export type Nutrition = {
  calories: number; // kcal por porción
  protein: number; // g
  carbs: number; // g
  sugar: number; // g
  fat: number; // g
  caffeineMg?: number; // solo si lleva cafeína
};

export type Product = {
  id: string;
  name: string;
  category: Category;
  emoji: string;
  shortDescription: string; // para quién es, en una frase (se ve en el catálogo)
  presentation: string; // ej.: "2 lb (907 g)"
  servings: number;
  servingSize: string; // ej.: "1 scoop (31 g)"
  purpose: string; // para qué sirve
  audience: string; // para quién es
  nutrition: Nutrition;
  ingredients: string;
  lactose: string;
  allergens: string;
  usage: string;
  warning?: string;
  price: number;
  wholesalePrice: number;
  wholesaleMinQty: number;
};

const PRODUCTS: Product[] = [
  {
    id: "whey-2lb",
    name: "Whey Protein 2lb",
    category: "Proteínas",
    emoji: "🥛",
    shortDescription: "Para ganar masa muscular sin subir de peso de más.",
    presentation: "2 lb (907 g)",
    servings: 29,
    servingSize: "1 scoop (31 g)",
    purpose: "Aporta proteína de rápida absorción para ayudar a recuperar y construir músculo después de entrenar.",
    audience: "Personas que entrenan con pesas y quieren ganar músculo sin subir de peso de más: aporta pocas calorías y poca grasa por porción.",
    nutrition: { calories: 120, protein: 24, carbs: 3, sugar: 2, fat: 1.5 },
    ingredients: "Concentrado de proteína de suero de leche, cacao, saborizante natural, lecitina de soya, edulcorante (sucralosa).",
    lactose: "Contiene lactosa (en cantidad reducida).",
    allergens: "Contiene leche y soya.",
    usage: "Mezcla 1 scoop con 250 ml de agua o leche. Tómalo después de entrenar o entre comidas.",
    price: 42,
    wholesalePrice: 38,
    wholesaleMinQty: 5,
  },
  {
    id: "isolate-2lb",
    name: "Proteína Isolate 2lb",
    category: "Proteínas",
    emoji: "💪",
    shortDescription: "Para definir: alta en proteína, casi sin azúcar ni grasa.",
    presentation: "2 lb (907 g)",
    servings: 29,
    servingSize: "1 scoop (31 g)",
    purpose: "Proteína aislada, más pura que la concentrada: da más proteína por porción con muy poca grasa y azúcar.",
    audience: "Personas en etapa de definición o que cuidan las calorías, y quienes digieren mal la lactosa.",
    nutrition: { calories: 110, protein: 27, carbs: 1, sugar: 0, fat: 0.5 },
    ingredients: "Aislado de proteína de suero de leche, saborizante natural, lecitina de girasol, estevia.",
    lactose: "Muy bajo en lactosa (es un aislado de suero), pero no es libre de lactosa.",
    allergens: "Contiene leche.",
    usage: "Mezcla 1 scoop con 250 ml de agua. Tómalo después de entrenar o como snack de proteína.",
    price: 55,
    wholesalePrice: 50,
    wholesaleMinQty: 5,
  },
  {
    id: "mass-gainer-5lb",
    name: "Mass Gainer 5lb",
    category: "Proteínas",
    emoji: "🍌",
    shortDescription: "Para quienes les cuesta subir de peso: muchas calorías y carbohidratos.",
    presentation: "5 lb (2268 g)",
    servings: 16,
    servingSize: "2 scoops (142 g)",
    purpose: "Mezcla alta en calorías, carbohidratos y proteína para ayudar a subir de peso y tener energía.",
    audience: "Personas delgadas que les cuesta subir de peso y necesitan sumar calorías. No es para definir ni para bajar de peso.",
    nutrition: { calories: 620, protein: 30, carbs: 110, sugar: 14, fat: 6 },
    ingredients: "Maltodextrina, concentrado de proteína de suero de leche, avena, cacao, aceite de girasol en polvo, saborizante natural.",
    lactose: "Contiene lactosa.",
    allergens: "Contiene leche. Puede contener trazas de gluten (avena).",
    usage: "Mezcla 2 scoops con 400 ml de leche o agua. Tómalo entre comidas o después de entrenar.",
    price: 48,
    wholesalePrice: 44,
    wholesaleMinQty: 5,
  },
  {
    id: "creatina-300g",
    name: "Creatina Monohidrato 300g",
    category: "Creatinas",
    emoji: "⚡",
    shortDescription: "Para ganar fuerza y rendimiento en pesas. Sin sabor.",
    presentation: "300 g",
    servings: 60,
    servingSize: "1 cucharada (5 g)",
    purpose: "Ayuda a mejorar la fuerza y el rendimiento en ejercicios cortos e intensos, como las pesas.",
    audience: "Personas que entrenan con pesas o deportes de fuerza. Se toma todos los días, también los de descanso.",
    nutrition: { calories: 0, protein: 0, carbs: 0, sugar: 0, fat: 0 },
    ingredients: "Creatina monohidrato (100 %).",
    lactose: "Sin lactosa.",
    allergens: "No contiene alérgenos declarados.",
    usage: "Mezcla 1 cucharada (5 g) con agua o tu batido una vez al día. Toma suficiente agua durante el día.",
    price: 24,
    wholesalePrice: 21,
    wholesaleMinQty: 5,
  },
  {
    id: "pre-explosivo",
    name: "Pre-entreno Explosivo",
    category: "Pre-entrenos",
    emoji: "🔥",
    shortDescription: "Para entrenar con más energía y enfoque. Lleva cafeína.",
    presentation: "300 g",
    servings: 30,
    servingSize: "1 scoop (10 g)",
    purpose: "Fórmula con cafeína para tener más energía y concentración durante el entrenamiento.",
    audience: "Adultos que entrenan y toleran la cafeína. Útil para entrenar en la mañana o en la tarde.",
    nutrition: { calories: 15, protein: 0, carbs: 3, sugar: 0, fat: 0, caffeineMg: 200 },
    ingredients: "Citrulina malato, beta-alanina, cafeína anhidra, taurina, saborizantes, colorante, sucralosa.",
    lactose: "Sin lactosa.",
    allergens: "No contiene alérgenos declarados.",
    usage: "Mezcla 1 scoop con 250 ml de agua, 20 a 30 minutos antes de entrenar. Empieza con media porción para probar tu tolerancia.",
    warning: "Contiene 200 mg de cafeína por porción. No apto para menores de 18 años, embarazadas, personas con problemas del corazón o presión alta. Evítalo después de las 4 pm.",
    price: 30,
    wholesalePrice: 27,
    wholesaleMinQty: 5,
  },
  {
    id: "bcaa-300g",
    name: "BCAA 2:1:1 300g",
    category: "Aminoácidos",
    emoji: "🧪",
    shortDescription: "Aminoácidos para recuperar mejor después de entrenar.",
    presentation: "300 g",
    servings: 30,
    servingSize: "1 scoop (10 g)",
    purpose: "Aporta aminoácidos ramificados (leucina, isoleucina y valina) para apoyar la recuperación muscular.",
    audience: "Personas que entrenan seguido y quieren apoyar su recuperación, sobre todo si entrenan en ayunas.",
    nutrition: { calories: 20, protein: 5, carbs: 0, sugar: 0, fat: 0 },
    ingredients: "L-leucina, L-isoleucina, L-valina, ácido cítrico, saborizante natural, estevia.",
    lactose: "Sin lactosa.",
    allergens: "No contiene alérgenos declarados.",
    usage: "Mezcla 1 scoop con 300 ml de agua, antes o durante el entrenamiento.",
    price: 28,
    wholesalePrice: 25,
    wholesaleMinQty: 5,
  },
  {
    id: "glutamina-300g",
    name: "Glutamina 300g",
    category: "Aminoácidos",
    emoji: "💧",
    shortDescription: "Para apoyar la recuperación en entrenamientos exigentes. Sin sabor.",
    presentation: "300 g",
    servings: 60,
    servingSize: "1 cucharada (5 g)",
    purpose: "Aminoácido que ayuda a la recuperación muscular después de entrenamientos intensos.",
    audience: "Personas que entrenan fuerte varias veces por semana.",
    nutrition: { calories: 20, protein: 5, carbs: 0, sugar: 0, fat: 0 },
    ingredients: "L-glutamina (100 %).",
    lactose: "Sin lactosa.",
    allergens: "No contiene alérgenos declarados.",
    usage: "Mezcla 1 cucharada (5 g) con agua o tu batido, una vez al día.",
    price: 26,
    wholesalePrice: 23,
    wholesaleMinQty: 5,
  },
  {
    id: "multivitaminico-60",
    name: "Multivitamínico 60 cápsulas",
    category: "Vitaminas",
    emoji: "💊",
    shortDescription: "Vitaminas y minerales para el día a día.",
    presentation: "60 cápsulas",
    servings: 60,
    servingSize: "1 cápsula",
    purpose: "Combina vitaminas y minerales para complementar la alimentación diaria.",
    audience: "Adultos con alimentación irregular o con mucha actividad física.",
    nutrition: { calories: 0, protein: 0, carbs: 0, sugar: 0, fat: 0 },
    ingredients: "Vitaminas A, C, D, E y del complejo B; zinc, magnesio, hierro, celulosa, cápsula vegetal.",
    lactose: "Sin lactosa.",
    allergens: "No contiene alérgenos declarados.",
    usage: "Toma 1 cápsula al día con una comida y un vaso de agua.",
    warning: "No excedas la dosis indicada. No sustituye una alimentación variada.",
    price: 22,
    wholesalePrice: 19,
    wholesaleMinQty: 5,
  },
  {
    id: "omega3-90",
    name: "Omega 3 90 cápsulas",
    category: "Vitaminas",
    emoji: "🐟",
    shortDescription: "Aceite de pescado para complementar tu alimentación.",
    presentation: "90 cápsulas",
    servings: 45,
    servingSize: "2 cápsulas",
    purpose: "Aporta ácidos grasos omega 3 (EPA y DHA) para complementar la dieta.",
    audience: "Adultos que comen poco pescado y quieren complementar su alimentación.",
    nutrition: { calories: 20, protein: 0, carbs: 0, sugar: 0, fat: 2 },
    ingredients: "Aceite de pescado concentrado, gelatina, glicerina, vitamina E.",
    lactose: "Sin lactosa.",
    allergens: "Contiene pescado.",
    usage: "Toma 2 cápsulas al día con una comida.",
    warning: "Contiene pescado. Si tomas anticoagulantes, consulta a tu médico antes de usarlo.",
    price: 25,
    wholesalePrice: 22,
    wholesaleMinQty: 5,
  },
  {
    id: "barras-proteina-12",
    name: "Barras de proteína (caja de 12)",
    category: "Snacks",
    emoji: "🍫",
    shortDescription: "Snack con proteína para llevar a donde vayas.",
    presentation: "12 barras (60 g c/u)",
    servings: 12,
    servingSize: "1 barra (60 g)",
    purpose: "Snack práctico con proteína para entre comidas o después de entrenar.",
    audience: "Personas que necesitan algo rápido con proteína cuando no pueden preparar un batido.",
    nutrition: { calories: 210, protein: 20, carbs: 22, sugar: 6, fat: 7 },
    ingredients: "Proteína de suero de leche, avena, almendras, jarabe de agave, cacao, aceite de girasol.",
    lactose: "Contiene lactosa (en cantidad reducida).",
    allergens: "Contiene leche, almendras y trazas de gluten (avena).",
    usage: "Una barra entre comidas o después de entrenar.",
    price: 34,
    wholesalePrice: 30,
    wholesaleMinQty: 5,
  },
];

export const CATEGORIES: ("Todos" | Category)[] = ["Todos", "Proteínas", "Creatinas", "Pre-entrenos", "Aminoácidos", "Vitaminas", "Snacks"];

// Simula una consulta a la base de datos (con una pequeña espera).
export async function getProducts(): Promise<Product[]> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  return PRODUCTS;
}

export function filterByCategory(products: Product[], category: "Todos" | Category): Product[] {
  return category === "Todos" ? products : products.filter((p) => p.category === category);
}

// Etiquetas cortas para el catálogo: lo que más preguntan los clientes (proteína, lactosa, grasa, azúcar...).
export function highlights(p: Product): string[] {
  const tags: string[] = [];
  if (p.nutrition.protein >= 20) tags.push(`${p.nutrition.protein} g proteína`);
  if (p.nutrition.caffeineMg) tags.push(`${p.nutrition.caffeineMg} mg cafeína`);
  if (p.nutrition.sugar === 0 && p.nutrition.calories > 0) tags.push("0 azúcar");
  if (p.nutrition.carbs >= 50) tags.push("Alto en carbohidratos");
  else if (p.nutrition.carbs <= 3 && p.nutrition.calories > 0) tags.push("Bajo en carbohidratos");
  if (p.nutrition.fat <= 2 && p.nutrition.calories > 0 && p.category === "Proteínas" && p.nutrition.fat > 0) tags.push("Bajo en grasa");
  if (/^sin lactosa/i.test(p.lactose)) tags.push("Sin lactosa");
  else if (/muy bajo en lactosa/i.test(p.lactose)) tags.push("Muy bajo en lactosa");
  else if (/contiene lactosa/i.test(p.lactose)) tags.push("Contiene lactosa");
  return tags;
}
