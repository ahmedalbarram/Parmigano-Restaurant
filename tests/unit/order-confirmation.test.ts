import { beforeEach, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  price: 8500,
  row: null as Record<string, unknown> | null,
  insert: vi.fn(),
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: db.row }) }) }),
      insert: db.insert,
    }),
  }),
}));

vi.mock("../../lib/supabase", () => ({
  getSupabaseClient: () => ({
    from: () => ({
      select: () => ({
        eq: () => ({
          eq: () => ({
            in: async () => ({
              data: [{ slug: "example-db-only", category_slug: "hot-coffee",
                confirmed_price_piastres: db.price, reference_price_piastres: 7900 }],
            }),
          }),
        }),
      }),
    }),
  }),
}));

import { POST } from "../../app/api/orders/route";

vi.mock("../../lib/supabase/server", () => ({
  createSupabaseServerClient: async () => ({
    from: () => ({ insert: db.insert }),
  }),
}));

const attempt = {
  key: "43194d12-9dc3-44d2-afb4-b3594c68c1f6",
  mode: "open", method: "pickup", note: "none", payment: "cash",
  lines: [{ id: "parmejano", slug: "example-db-only", size: null, extras: [], quantity: 1 }],
};

function confirm(price: number) {
  return POST(new Request("http://localhost/api/orders", {
    method: "POST",
    body: JSON.stringify({
      attempt, expected: { amounts: [price], subtotal: price, fee: 0, total: price },
    }),
  }));
}

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://mock.invalid");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "mock-key");
  db.insert.mockReset();
  db.row = null;
  db.price = 8500;
});

it("requires explicit reconfirmation when a live price changes", async () => {
  const response = await confirm(7900);
  expect(response.status).toBe(409);
  expect((await response.json()).price.total).toBe(8500);
  expect(db.insert).not.toHaveBeenCalled();
});

it("returns a retryable error when saving fails, and preserves the price on retry after success", async () => {
  db.insert.mockResolvedValueOnce({ error: { code: "test_failure" } });
  const failed = await confirm(8500);
  expect(failed.status).toBe(503);
  expect(await failed.json()).not.toHaveProperty("receipt");

  db.insert.mockImplementationOnce(async row => {
    db.row = row;
    return { error: null };
  });
  const saved = await confirm(8500);
  expect(saved.status).toBe(201);
  const body = await saved.json();
  expect(body.receipt.price.amounts).toEqual([8500]);

  db.price = 9300;
  const repeated = await confirm(8500);
  expect(repeated.status).toBe(200);
  expect(await repeated.json()).toEqual(body);
  expect(db.insert).toHaveBeenCalledTimes(2);
});
