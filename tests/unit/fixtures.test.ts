import { describe, expect, it } from "vitest";
import { catalog, categories, signatures } from "../../lib/catalog";
import ar from "../../messages/ar.json";
import en from "../../messages/en.json";

describe("fixture menu", () => {
  const products = Object.values(catalog).flat();
  it("keeps unique IDs and the same menu in both languages", () => {
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
    expect(categories.map((key) => catalog[key].length)).toEqual([18, 6, 7, 9, 6]);
    expect(Object.keys(ar)).toEqual(Object.keys(en));
    for (const product of products) {
      expect(ar.items[product.id].name).toBeTruthy();
      expect(en.items[product.id].name).toBeTruthy();
      expect(Object.keys(ar.items[product.id])).toEqual(
        Object.keys(en.items[product.id]),
      );
    }
  });
  it("prices pizza sizes and single items in positive integer piastres", () => {
    for (const category of categories)
      for (const item of catalog[category]) {
        expect(item.prices.length).toBe(category === "pizza" ? 2 : 1);
        for (const p of item.prices)
          expect(Number.isInteger(p) && p > 0).toBe(true);
      }
    expect(signatures.map((p) => p.prices[0])).toEqual([15500, 19500, 20500]);
  });
});
