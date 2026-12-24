import { expect, it } from "vitest";
import { buildRecipeUrl, packLayout, parseBuilderQuery, recipePieces } from "../../lib/builder";
import { cartReducer, quote, restoreCart, type CustomLine } from "../../lib/cart";
import { validateOrder } from "../../lib/demo-order";

const pie: CustomLine = {
  id: "custom", quantity: 2, size: null, extras: [],
  recipe: {
    name: "Fire", size: 38, crust: "stuffed", cheese: "four", sauce: "pesto",
    toppings: ["onion"],
    layout: packLayout([{ id: "onion", uid: "1", x: -.25, y: .35, rot: -14, scale: 1.08 }]),
  },
};

it("retains custom positions, including a design with no toppings", () => {
  for (const recipe of [pie.recipe, { ...pie.recipe, toppings: [], layout: "" }]) {
    const url = new URL(buildRecipeUrl("ar", recipe), "http://localhost");
    const result = parseBuilderQuery(Object.fromEntries(url.searchParams));
    expect(result).toEqual(recipe);
    expect(packLayout(recipePieces(result))).toBe(recipe.layout);
  }
});

it("merges only matching designs, restores the bag and prices mixed orders", () => {
  const other = { ...pie, recipe: { ...pie.recipe, layout: packLayout(recipePieces(pie.recipe).map(p => ({...p, x: .25}))) } };
  const lines = cartReducer([pie, other], { type: "add", line: pie });
  expect(lines.map(l => l.quantity)).toEqual([4, 2]);
  expect(restoreCart(JSON.stringify({ version: 1, lines }))).toEqual({ lines, stale: false });
  expect(quote([pie, { id: "cola", quantity: 1, size: null, extras: [] }], "zoneA").total).toBe(74000);
});

it("checks the recipe on the server without trusting client prices", () => {
  const request = { method: "pickup", mode: "open", note: "none", key: "43194d12-9dc3-44d2-afb4-b3594c68c1f6" };
  expect(validateOrder({ ...request, lines: [pie] }).price?.total).toBe(68000);
  for (const patch of [{ size: 40 }, { price: 1 }, { layout: "" }, { toppings: ["corn"] }, { toppings: ["onion", "onion"] }]) {
    expect(validateOrder({ ...request, lines: [{ ...pie, recipe: { ...pie.recipe, ...patch } }] }).error).toBe("unavailable");
  }
});
