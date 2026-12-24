import { it, expect } from "vitest";
import { catalog } from "../../lib/catalog";
import {
  normalizeSearch,
  parseChoice,
  choiceUrl,
  lineTotal,
} from "../../lib/product";
const pizza = catalog.pizza[0];
it("prices a large with cheese per pizza, round-tripping options", () => {
  const selected = parseChoice(pizza, { size: "32", extras: "mozzarella" });
  expect(lineTotal(pizza, selected)).toBe(24500);
  const double = { ...selected, quantity: 2 };
  expect(lineTotal(pizza, double)).toBe(49000);
  const path = choiceUrl("en", pizza.id, double);
  expect(
    parseChoice(
      pizza,
      Object.fromEntries(new URL(path, "http://localhost").searchParams),
    ),
  ).toEqual(double);
});
it("rejects invalid line values and normalizes untrusted query choices", () => {
  const selected = parseChoice(pizza, {
    qty: "20",
    size: "27",
    extras: "fake,olives,olives",
  });
  expect(selected).toEqual({ size: 25, quantity: 1, extras: ["olives"] });
  expect(() => lineTotal(pizza, { ...selected, quantity: 11 })).toThrow();
  expect(() =>
    lineTotal(pizza, { ...selected, extras: ["olives", "olives"] }),
  ).toThrow();
  expect(() => lineTotal(catalog.drinks[1], selected)).toThrow();
  expect(
    parseChoice(catalog.drinks[0], { size: "32", extras: "olives", qty: "10" }),
  ).toEqual({ quantity: 10, size: null, extras: [] });
});
it("matches mixed-case, accented and vocalized search terms", () => {
  expect(normalizeSearch("مُوتزاريـلا")).toBe(normalizeSearch("موتزاريلا"));
  expect(normalizeSearch("  BBQ-chicken ")).toBe("bbq chicken");
  expect(normalizeSearch("أربع")).toBe("اربع");
});
