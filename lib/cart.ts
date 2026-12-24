import { z } from "zod";
import {
  products,
  extraIds,
  soldOut,
  lineTotal,
  type Slug,
  type Choice,
} from "./product";
import { settings } from "./catalog";

import { designSchema, calculateBuilderPrice } from "./builder";
import {
  effectivePricePiastres,
  findParmejanoProduct,
  parmejanoToppings,
} from "./parmejano";

const parmejanoSchema = z.strictObject({
  id: z.literal("parmejano"),
  slug: z.string().min(1).max(100),
  size: z.null(),
  extras: z.array(z.string()).max(parmejanoToppings.length),
  quantity: z.number().int().min(1).max(10),
});
export type ParmejanoLine = z.infer<typeof parmejanoSchema>;

export function parmejanoLineAmount(line: ParmejanoLine) {
  const product = findParmejanoProduct(line.slug);
  if (!product) throw new RangeError("product");
  const base = effectivePricePiastres(product);
  if (base === null) throw new RangeError("price");
  const uniqueExtras = [...new Set(line.extras)];
  let extrasTotal = 0;
  for (const extraId of uniqueExtras) {
    const topping = parmejanoToppings.find(
      (t) => t.id === extraId && t.compatibleCategories.includes(product.category),
    );
    if (!topping) throw new RangeError("topping");
    extrasTotal += topping.pricePiastres;
  }
  return (base + extrasTotal) * line.quantity;
}

const customSchema = z.strictObject({
  id: z.literal("custom"),
  size: z.null(),
  extras: z.tuple([]),
  quantity: z.number().int().min(1).max(10),
  recipe: designSchema,
});
export type CustomLine = z.infer<typeof customSchema>;
export type Line = ({ id: Slug } & Choice) | CustomLine | ParmejanoLine;
export const cartKey = "forn.cart.v1";
export const maxLines = 54;
export function findProduct(id: Slug) {
  const product = products.find((p) => p.id === id);
  if (!product) throw new RangeError("product");
  return product;
}
export function lineKey(line: Line) {
  if (line.id === "custom") {
    const { name, size, crust, sauce, cheese, toppings, layout } = line.recipe;
    return "custom/" + JSON.stringify([name, size, crust, sauce, cheese, toppings, layout]);
  }
  if (line.id === "parmejano") {
    const sorted = [...new Set(line.extras)].sort();
    return ["parmejano", line.slug, ...sorted].join("/");
  }
  return [
    line.id,
    line.size,
    ...extraIds.filter((id) => line.extras.includes(id)),
  ].join("/");
}
export function amount(line: Line) {
  if (line.id === "custom") return calculateBuilderPrice(line.recipe) * line.quantity;
  if (line.id === "parmejano") return parmejanoLineAmount(line);
  return lineTotal(findProduct(line.id), line);
}
export function validLine(line: Line) {
  if (line.id === "custom") return customSchema.safeParse(line).success;
  if (line.id === "parmejano") {
    return parmejanoSchema.safeParse(line).success &&
      new Set(line.extras).size === line.extras.length;
  }
  try {
    return Number.isSafeInteger(amount(line));
  } catch {
    return false;
  }
}
const menuSchema = z
  .strictObject({
    id: z.enum(products.map((p) => p.id)),
    size: z.union([z.literal(25), z.literal(32), z.null()]),
    extras: z.array(z.enum(extraIds)).max(extraIds.length),
    quantity: z.number().int().min(1).max(10),
  })
  .refine(validLine);

export const lineSchema = z.union([menuSchema, customSchema, parmejanoSchema.refine(validLine)]);

export type CartAction =
  | { type: "add"; line: Line }
  | { type: "edit"; previous: Line; line: Line }
  | { type: "remove"; previous: Line }
  | { type: "clear" };
export type CartError = "limit" | "unavailable" | "changed" | "storage";
export function cartReducer(lines: Line[], action: CartAction): Line[] {
  if (action.type === "clear") return [];
  const next = lines.slice();
  let position = next.length;
  if (action.type !== "add") {
    position = next.findIndex((l) => lineKey(l) === lineKey(action.previous));
    if (position < 0 || next[position].quantity !== action.previous.quantity)
      throw new Error("changed");
    next.splice(position, 1);
    if (action.type === "remove") return next;
  }
  const entry = action.line;
  if (
    (entry.id !== "custom" && entry.id !== "parmejano" && soldOut.includes(entry.id)) ||
    !validLine(entry)
  )
    throw new Error("unavailable");
  const index = next.findIndex((l) => lineKey(l) === lineKey(entry));
  if (index < 0) {
    if (next.length >= maxLines) throw new Error("limit");
    next.splice(
      position,
      0,
      entry.id === "custom"
        ? entry
        : entry.id === "parmejano"
          ? { ...entry, extras: [...new Set(entry.extras)].sort() }
          : {
              ...entry,
              extras: extraIds.filter((id) => entry.extras.includes(id)),
            },
    );
  } else {
    const quantity = next[index].quantity + entry.quantity;
    if (quantity > 10) throw new Error("limit");
    next[index] = { ...next[index], quantity };
  }
  return next;
}
export function restoreCart(raw: string | null): {
  lines: Line[];
  stale: boolean;
} {
  let lines: Line[] = [];
  if (raw === null) return { lines, stale: false };
  try {
    const data = JSON.parse(raw);
    if (
      data?.version !== 1 ||
      !Array.isArray(data.lines) ||
      data.lines.length > maxLines
    )
      throw new Error();
    let stale = false;
    for (const row of data.lines) {
      const result = lineSchema.safeParse(row);
      if (!result.success) {
        stale = true;
        continue;
      }
      try {
        lines = cartReducer(lines, { type: "add", line: result.data });
      } catch {
        stale = true;
      }
    }
    return { lines, stale };
  } catch {
    return { lines: [], stale: true };
  }
}
export const methods = ["pickup", "zoneA", "zoneB"] as const;
export type Method = (typeof methods)[number];
export const paymentMethods = [
  "cash",
  "card_on_delivery",
  "instapay_demo",
  "online_pending",
] as const;
export type PaymentMethod = (typeof paymentMethods)[number];
export const notes = ["none", "slice", "napkins"] as const;
export type Note = (typeof notes)[number];
export const demoModes = ["open", "closed", "auto"] as const;
export type DemoMode = (typeof demoModes)[number];
export function openForDemo(mode: DemoMode, date = new Date()) {
  if (mode !== "auto") return mode === "open";
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: settings.timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
  return time >= settings.opens && time < settings.closes;
}
export function quoteAmounts(amounts: number[], method: Method) {
  const subtotal = amounts.reduce((a, b) => a + b, 0);
  const fee = method === "pickup" ? settings.pickup : settings.zones[method];
  return { amounts, subtotal, fee, total: subtotal + fee };
}

export function quote(lines: Line[], method: Method) {
  return quoteAmounts(lines.map(amount), method);
}
