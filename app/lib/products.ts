// Datos FICTICIOS de productos. Más adelante vendrán de la base de datos (Supabase).
export type Category = "Proteínas" | "Creatinas" | "Pre-entrenos";

export type Product = {
  id: string;
  name: string;
  category: Category;
  emoji: string;
  shortDescription: string;
  description: string;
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
    shortDescription: "Para quienes buscan ganar masa muscular sin subir de peso de más.",
    description: "Proteína de suero de leche de rápida absorción. Ideal después de entrenar.",
    price: 42,
    wholesalePrice: 38,
    wholesaleMinQty: 5,
  },
  {
    id: "isolate-2lb",
    name: "Proteína Isolate 2lb",
    category: "Proteínas",
    emoji: "💪",
    shortDescription: "Para definir: alta proteína, bajo en azúcar y grasa.",
    description: "Proteína aislada con muy poca grasa y azúcar, pensada para etapas de definición.",
    price: 55,
    wholesalePrice: 50,
    wholesaleMinQty: 5,
  },
  {
    id: "mass-gainer-5lb",
    name: "Mass Gainer 5lb",
    category: "Proteínas",
    emoji: "🍌",
    shortDescription: "Para quienes les cuesta subir de peso y necesitan más calorías.",
    description: "Mezcla alta en calorías y proteína para apoyar el aumento de peso.",
    price: 48,
    wholesalePrice: 44,
    wholesaleMinQty: 5,
  },
  {
    id: "creatina-300g",
    name: "Creatina Monohidrato 300g",
    category: "Creatinas",
    emoji: "⚡",
    shortDescription: "Para ganar fuerza y rendimiento en pesas.",
    description: "Creatina monohidrato pura, sin sabor, para mezclar con agua o tu batido.",
    price: 24,
    wholesalePrice: 21,
    wholesaleMinQty: 5,
  },
  {
    id: "pre-explosivo",
    name: "Pre-entreno Explosivo",
    category: "Pre-entrenos",
    emoji: "🔥",
    shortDescription: "Para entrenar con más energía y enfoque.",
    description: "Fórmula con cafeína para tomar antes de entrenar. Evítalo en la tarde-noche.",
    price: 30,
    wholesalePrice: 27,
    wholesaleMinQty: 5,
  },
];

export const CATEGORIES: ("Todos" | Category)[] = ["Todos", "Proteínas", "Creatinas", "Pre-entrenos"];

// Simula una consulta a la base de datos (con una pequeña espera).
export async function getProducts(): Promise<Product[]> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  return PRODUCTS;
}

export function filterByCategory(products: Product[], category: "Todos" | Category): Product[] {
  return category === "Todos" ? products : products.filter((p) => p.category === category);
}
