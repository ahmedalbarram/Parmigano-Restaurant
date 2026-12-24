import { z } from "zod";
export const builderSizes = [
  { id: 25, price: 13500, scale: 0.8 },
  { id: 32, price: 18500, scale: 0.94 },
  { id: 38, price: 23500, scale: 1.06 },
] as const;
export type BuilderSize = (typeof builderSizes)[number]["id"];

export const builderCrusts = [
  { id: "classic", price: 0 },
  { id: "garlic", price: 1500 },
  { id: "stuffed", price: 3500 },
] as const;
export type BuilderCrust = (typeof builderCrusts)[number]["id"];

export const builderSauces = [
  { id: "tomato", price: 0, color: "#b82a18", accent: "#d9452d" },
  { id: "cream", price: 1500, color: "#f3e6cb", accent: "#e4cfa4" },
  { id: "pesto", price: 2000, color: "#3b6b34", accent: "#568c44" },
  { id: "bbq", price: 1500, color: "#5c2618", accent: "#823822" },
] as const;
export type BuilderSauce = (typeof builderSauces)[number]["id"];

export const builderCheeses = [
  { id: "mozzarella", price: 0 },
  { id: "extra", price: 3500 },
  { id: "four", price: 4000 },
  { id: "light", price: 0 },
] as const;
export type BuilderCheese = (typeof builderCheeses)[number]["id"];

export const builderToppings = [
  { id: "pepperoni", price: 3000 },
  { id: "mushrooms", price: 2000 },
  { id: "olives", price: 1500 },
  { id: "basil", price: 1000 },
  { id: "jalapeno", price: 1500 },
  { id: "onion", price: 1000 },
  { id: "chicken", price: 3500 },
  { id: "shrimp", price: 5000 },
  { id: "corn", price: 1200 },
  { id: "cherry", price: 1500 },
] as const;
export type BuilderTopping = (typeof builderToppings)[number]["id"];

export type PlacedTopping = {
  uid: string;
  id: BuilderTopping;
  /** Normalized offset from pizza center (-1..1, kept inside radius <= 0.68) */
  x: number;
  y: number;
  rot: number;
  scale: number;
};

export type PizzaRecipe = {
  id: string;
  name: string;
  size: BuilderSize;
  crust: BuilderCrust;
  sauce: BuilderSauce;
  cheese: BuilderCheese;
  toppings: BuilderTopping[];
  layout?: string;
  createdAt: string;
};

export const RECIPES_STORAGE_KEY = "forn.recipes.v1";

export function calculateBuilderPrice(config: {
  size: BuilderSize;
  crust: BuilderCrust;
  sauce: BuilderSauce;
  cheese: BuilderCheese;
  toppings: BuilderTopping[];
}): number {
  const sizePrice =
    builderSizes.find((s) => s.id === config.size)?.price ?? 13500;
  const crustPrice =
    builderCrusts.find((c) => c.id === config.crust)?.price ?? 0;
  const saucePrice =
    builderSauces.find((s) => s.id === config.sauce)?.price ?? 0;
  const cheesePrice =
    builderCheeses.find((c) => c.id === config.cheese)?.price ?? 0;
  const uniqueToppings = Array.from(new Set(config.toppings));
  const toppingsPrice = uniqueToppings.reduce((sum, id) => {
    const found = builderToppings.find((t) => t.id === id);
    return sum + (found?.price ?? 0);
  }, 0);
  return sizePrice + crustPrice + saucePrice + cheesePrice + toppingsPrice;
}

/** Deterministic pseudo-random helper for balanced ring placement */
export function scatterTopping(
  id: BuilderTopping,
  existingCount: number,
  seedOffset = 0,
): PlacedTopping[] {
  const count =
    id === "basil" || id === "cherry" || id === "jalapeno" ? 6 : 7;
  const out: PlacedTopping[] = [];
  const goldenAngle = 2.399963229728653;
  for (let i = 0; i < count; i++) {
    const step = i + existingCount * 2 + seedOffset;
    const angle = step * goldenAngle + (i * 0.19);
    const radius = i === 0 && count >= 7 ? 0.14 : 0.28 + ((i * 0.19) % 0.36);
    out.push({
      uid: `${id}-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      id,
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * radius,
      rot: ((step * 57) % 360) - 180,
      scale: 0.9 + ((step * 13) % 24) / 100,
    });
  }
  return out;
}

// Fixed-width base36 keeps a full design small enough for a shared URL.
// One topping index, two coordinates, rotation and scale per piece.
export function packLayout(placed: PlacedTopping[]) {
  const pair = (n: number) => Math.round(n).toString(36).padStart(2, "0");
  return placed.map(p =>
    builderToppings.findIndex(t => t.id === p.id).toString(36) +
    pair(p.x * 800 + 600) + pair(p.y * 800 + 600) +
    pair(p.rot + 180) + pair(p.scale * 100)
  ).join("");
}

export function unpackLayout(layout: string, toppings: BuilderTopping[]) {
  if (layout.length > 900 || layout.length % 9 || /[^0-9a-z]/.test(layout)) return null;
  const result: PlacedTopping[] = [];
  for (let i = 0; i < layout.length; i += 9) {
    const pair = (k: number) => parseInt(layout.slice(i + k, i + k + 2), 36);
    const id = builderToppings[parseInt(layout[i], 36)]?.id;
    const x = (pair(1) - 600) / 800, y = (pair(3) - 600) / 800;
    const rot = pair(5) - 180, scale = pair(7) / 100;
    if (!toppings.includes(id) || Math.hypot(x,y) > 0.68 ||
        Math.abs(rot) > 180 || scale < 0.9 || scale > 1.13) return null;
    result.push({ id, x, y, rot, scale, uid: id + "-" + i });
  }
  return toppings.every(id => result.some(p => p.id === id)) ? result : null;
}

export function recipePieces(recipe: { toppings: BuilderTopping[]; layout?: string }) {
  return unpackLayout(recipe.layout ?? "", recipe.toppings) ??
    recipe.toppings.flatMap((id, i) => scatterTopping(id, i, i * 3));
}

export const designSchema = z.strictObject({
  name: z.string().trim().min(1).max(40),
  size: z.literal([25, 32, 38]),
  crust: z.enum(builderCrusts.map(c => c.id)),
  sauce: z.enum(builderSauces.map(s => s.id)),
  cheese: z.enum(builderCheeses.map(c => c.id)),
  toppings: z.array(z.enum(builderToppings.map(t => t.id))).max(builderToppings.length)
    .refine(ids => new Set(ids).size === ids.length),
  layout: z.string().max(900),
}).refine(r => unpackLayout(r.layout, r.toppings) !== null);
export type Design = z.infer<typeof designSchema>;

export function buildRecipeUrl(
  locale: string,
  config: {
    name: string;
    size: BuilderSize;
    crust: BuilderCrust;
    sauce: BuilderSauce;
    cheese: BuilderCheese;
    toppings: BuilderTopping[];
    layout?: string;
  },
): string {
  const q = new URLSearchParams();
  if (config.name.trim()) q.set("name", config.name.trim().slice(0, 40));
  q.set("size", String(config.size));
  if (config.crust !== "classic") q.set("crust", config.crust);
  if (config.sauce !== "tomato") q.set("sauce", config.sauce);
  if (config.cheese !== "mozzarella") q.set("cheese", config.cheese);
  if (config.layout) q.set("map", config.layout);
  q.set("top", Array.from(new Set(config.toppings)).join(","));
  return `/${locale}/build?${q.toString()}`;
}

export function parseBuilderQuery(
  query: Record<string, string | string[] | undefined>,
) {
  const rawSize = Number(query.size);
  const size: BuilderSize =
    rawSize === 32 || rawSize === 38 ? rawSize : 25;
  const crust: BuilderCrust =
    builderCrusts.find((c) => c.id === query.crust)?.id ?? "classic";
  const sauce: BuilderSauce =
    builderSauces.find((s) => s.id === query.sauce)?.id ?? "tomato";
  const cheese: BuilderCheese =
    builderCheeses.find((c) => c.id === query.cheese)?.id ?? "mozzarella";
  const rawTop = typeof query.top === "string" ? query.top.split(",") : [];
  const toppings: BuilderTopping[] = Array.from(
    new Set(
      rawTop.filter((t): t is BuilderTopping =>
        builderToppings.some((bt) => bt.id === t),
      ),
    ),
  );
  const name = typeof query.name === "string" ? query.name.slice(0, 40) : "";
  return { name, size, crust, sauce, cheese, toppings: query.top === undefined ? ["basil" as const] : toppings, layout: typeof query.map === "string" ? query.map : "" };
}

export function readSavedRecipes(): PizzaRecipe[] {
  try {
    const raw = localStorage.getItem(RECIPES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 12).filter(entry => {
      if (!entry || typeof entry.id !== "string" || !Array.isArray(entry.toppings)) return false;
      const { id, createdAt, ...recipe } = entry;
      return typeof id === "string" && typeof createdAt === "string" &&
        designSchema.safeParse({ ...recipe, layout: recipe.layout ?? packLayout(recipePieces(recipe)) }).success;
    });
  } catch {
    return [];
  }
}

export function writeSavedRecipes(recipes: PizzaRecipe[]) {
  try {
    localStorage.setItem(
      RECIPES_STORAGE_KEY,
      JSON.stringify(recipes.slice(0, 12)),
    );
  } catch {
    // ignore storage errors
  }
}
