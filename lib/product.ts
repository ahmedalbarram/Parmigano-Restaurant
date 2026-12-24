import { catalog, categories, isPizza, sizes } from "./catalog";

export const products = Object.values(catalog).flat();
export type Product = (typeof products)[number];
export type Slug = Product["id"];
export const extras = {
  mozzarella: 3500,
  mushrooms: 2000,
  olives: 1500,
} as const;
export type Extra = keyof typeof extras;
export const extraIds = Object.keys(extras) as Extra[];
export type Choice = {
  size: 25 | 32 | null;
  extras: Extra[];
  quantity: number;
};
type Allergen = "wheat" | "milk" | "egg" | "fish" | "shellfish";
const pizzaFlags = ["wheat", "milk"] as const;
export const allergens: Record<Slug, readonly Allergen[]> = {
  margherita: pizzaFlags,
  pepperoni: pizzaFlags,
  bbq: pizzaFlags,
  vegetables: pizzaFlags,
  cheese: pizzaFlags,
  sausage: pizzaFlags,
  truffle: pizzaFlags,
  diavola: pizzaFlags,
  pesto: pizzaFlags,
  bread: ["wheat", "milk"],
  wedges: [],
  knots: ["wheat", "milk"],
  caprese: ["milk"],
  lemonade: [],
  cola: [],
  hibiscus: [],
  tiramisu: ["wheat", "milk", "egg"],
  cake: ["wheat", "milk", "egg"],
  cannoli: ["wheat", "milk"],
  buffalo: ["wheat", "milk", "egg"],
  shawarma: pizzaFlags,
  spinach: pizzaFlags,
  shrimp: ["wheat", "shellfish"],
  burger: pizzaFlags,
  eggplant: pizzaFlags,
  burrata: pizzaFlags,
  corn: pizzaFlags,
  tuna: ["wheat", "milk", "fish"],
  "slice-cheese": pizzaFlags,
  "slice-pepperoni": pizzaFlags,
  "slice-bbq": pizzaFlags,
  "slice-mushroom": pizzaFlags,
  "slice-veggie": pizzaFlags,
  "slice-beef": pizzaFlags,
  fries: [],
  sticks: ["wheat", "milk", "egg"],
  wings: ["milk"],
  orange: [],
  peach: [],
  mango: [],
  latte: ["milk"],
  strawberry: [],
  shake: ["milk"],
  brownie: ["wheat", "milk", "egg"],
  cheesecake: ["wheat", "milk", "egg"],
  cinnamon: ["wheat", "milk", "egg"],
};
export const soldOut: readonly Slug[] = [];
export function categoryOf(id: Slug) {
  return categories.find((group) => catalog[group].some((p) => p.id === id))!;
}
export function parseChoice(
  product: Product,
  query: Record<string, string | string[] | undefined>,
): Choice {
  const pizza = isPizza(product);
  const selected =
    typeof query.extras === "string" ? query.extras.split(",") : [];
  const quantity =
    typeof query.qty === "string" && /^(?:[1-9]|10)$/.test(query.qty)
      ? Number(query.qty)
      : 1;
  return {
    size: pizza ? (query.size === "32" ? 32 : 25) : null,
    extras: pizza ? extraIds.filter((id) => selected.includes(id)) : [],
    quantity,
  };
}
export function choiceUrl(locale: string, id: Slug, choice: Choice) {
  const query = new URLSearchParams();
  if (choice.size === 32) query.set("size", "32");
  const sorted = extraIds.filter((id) => choice.extras.includes(id));
  if (sorted.length) query.set("extras", sorted.join(","));
  if (choice.quantity !== 1) query.set("qty", String(choice.quantity));
  return `/${locale}/menu/${id}` + (query.size ? "?" + query : "");
}
export function lineTotal(product: Product, choice: Choice) {
  const index = choice.size === sizes[1] ? 1 : 0;
  const base = product.prices[index];
  if (
    base === undefined ||
    (isPizza(product)
      ? choice.size === null || !sizes.includes(choice.size)
      : choice.size !== null || choice.extras.length > 0) ||
    !Number.isInteger(choice.quantity) ||
    choice.quantity < 1 ||
    choice.quantity > 10 ||
    new Set(choice.extras).size !== choice.extras.length ||
    choice.extras.some((id) => !extraIds.includes(id))
  )
    throw new RangeError("Invalid product selection");
  return (
    (base + choice.extras.reduce((sum, id) => sum + extras[id], 0)) *
    choice.quantity
  );
}
export function normalizeSearch(value: string) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\p{M}ـ]/gu, "")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}
