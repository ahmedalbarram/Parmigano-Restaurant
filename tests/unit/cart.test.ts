import { it, expect } from "vitest";
import {
  cartReducer,
  quote,
  restoreCart,
  openForDemo,
  type Line,
} from "../../lib/cart";
import { validateOrder } from "../../lib/demo-order";
const pizza: Line = {
  id: "margherita",
  size: 32,
  extras: ["mozzarella"],
  quantity: 2,
};
const cola: Line = { id: "cola", quantity: 1, size: null, extras: [] };
const lines = [pizza, cola];
const request = {
  method: "zoneA",
  mode: "open",
  note: "none",
  key: "43194d12-9dc3-44d2-afb4-b3594c68c1f6",
  lines,
};
it("calculates in piastres and switches between zones and free pickup", () => {
  expect(quote(lines, "zoneA")).toEqual({
    amounts: [49000, 3500],
    subtotal: 52500,
    fee: 2500,
    total: 55000,
  });
  expect(quote(lines, "pickup").total).toBe(52500);
  expect(quote(lines, "zoneB").total).toBe(56500);
  expect(validateOrder(request).price?.total).toBe(55000);
});
it("matches unordered extra sets, separates variants, edits and removes", () => {
  const alt: Line = { ...pizza, extras: ["olives", "mozzarella"] };
  const merged = cartReducer([alt], {
    type: "add",
    line: { ...alt, extras: ["mozzarella", "olives"] },
  });
  expect(merged).toHaveLength(1);
  expect(merged[0].quantity).toBe(4);
  const distinct = cartReducer(merged, { type: "add", line: pizza });
  expect(distinct).toHaveLength(2);
  const edited = cartReducer(distinct, {
    type: "edit",
    previous: merged[0],
    line: pizza,
  });
  expect(edited).toEqual([{ ...pizza, quantity: 4 }]);
  expect(cartReducer(edited, { type: "remove", previous: edited[0] })).toEqual(
    [],
  );
  expect(() =>
    cartReducer(edited, { type: "remove", previous: pizza }),
  ).toThrow("changed");
});
it("rejects overflow without discarding an existing line", () => {
  const input = [
    { ...pizza, quantity: 10 },
    { ...pizza, size: 25 as const },
  ];
  expect(() => cartReducer(input, { type: "add", line: pizza })).toThrow(
    "limit",
  );
  expect(() =>
    cartReducer(input, { type: "edit", previous: input[1], line: pizza }),
  ).toThrow("limit");
  expect(input).toHaveLength(2);
});
it("discards broken data, unavailable IDs and injected prices", () => {
  expect(restoreCart("bad-json").stale).toBe(true);
  expect(restoreCart(JSON.stringify({ version: 2, lines })).lines).toHaveLength(
    0,
  );
  expect(
    restoreCart(
      JSON.stringify({
        version: 1,
        lines: [pizza, { ...cola, price: 1 }, { ...pizza, id: "xxx" }],
      }),
    ),
  ).toEqual({ lines: [pizza], stale: true });
});
it("checks closed hours, invalid choices, duplicate lines and undeclared data", () => {
  expect(openForDemo("auto", new Date("2026-12-21T12:00:00Z"))).toBe(true);
  expect(openForDemo("auto", new Date("2026-12-21T02:00:00Z"))).toBe(false);
  expect(validateOrder({ ...request, mode: "closed" }).error).toBe("closed");
  for (const overrides of [
    { lines: [] },
    { lines: [pizza, pizza] },
    { lines: [{ ...pizza, quantity: 0 }] },
    { lines: [{ ...cola, extras: ["olives"] }] },
    { method: "zoneC" },
    { phone: "xxx" },
    { total: 1 },
  ]) {
    expect(validateOrder({ ...request, ...overrides }).error).toBe(
      "unavailable",
    );
  }
});
