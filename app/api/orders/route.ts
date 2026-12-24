import { NextResponse } from "next/server";
import { receiptSchema, unpackOrderItems, type Attempt } from "../../../lib/demo-order";
import { confirmationSchema, currentOrderQuote, readStoredOrder } from "../../../lib/order-persistence";
import { createSupabaseServerClient } from "../../../lib/supabase/server";

const unavailable = () => NextResponse.json({ error: "storage" }, { status: 503 });

async function existingOrder(attempt: Attempt) {
  const { data, error } = await readStoredOrder(attempt.key);
  if (error) return unavailable();
  if (!data) return null;
  const items = unpackOrderItems(data.items);
  if (!items?.amounts ||
      JSON.stringify(items.lines) !== JSON.stringify(attempt.lines) ||
      data.method !== attempt.method || data.note !== attempt.note ||
      data.payment_method !== attempt.payment) {
    return NextResponse.json({ error: "changed" }, { status: 409 });
  }
  const receipt = receiptSchema.safeParse({
    token: data.order_token, created: data.created_at,
    method: data.method, note: data.note, payment: data.payment_method,
    lines: items.lines,
    price: { amounts: items.amounts, subtotal: data.subtotal_piastres,
      fee: data.fee_piastres, total: data.total_piastres },
  });
  return receipt.success ? NextResponse.json({ receipt: receipt.data }) : unavailable();
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    const raw = await req.text();
    if (raw.length > 128000) return NextResponse.json({ error: "unavailable" }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 400 });
  }
  const parsed = confirmationSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "unavailable" }, { status: 422 });

  const { attempt, expected } = parsed.data;
  const supabase = await createSupabaseServerClient(attempt.key);
  if (!supabase) return unavailable();

  // Check the token before repricing so a retry returns the original sale.
  const existing = await existingOrder(attempt);
  if (existing) return existing;

  const result = await currentOrderQuote(attempt);
  if (result.error)
    return NextResponse.json({ error: result.error }, { status: result.error === "storage" ? 503 : 422 });

  const price = result.price;
  if (!expected || price.total !== expected.total || price.fee !== expected.fee ||
      price.amounts.length !== expected.amounts.length ||
      price.amounts.some((value, index) => value !== expected.amounts[index])) {
    return NextResponse.json({ error: "reprice", price }, { status: 409 });
  }

  // Store the price snapshot with every line in the existing JSON column.
  const created = new Date().toISOString();
  const { error } = await supabase.from("orders").insert({
    order_token: attempt.key,
    status: "new",
    method: attempt.method,
    note: attempt.note,
    payment_method: attempt.payment,
    created_at: created,
    subtotal_piastres: price.subtotal,
    fee_piastres: price.fee,
    total_piastres: price.total,
    items: attempt.lines.map((line, index) => ({ ...line, line_amount_piastres: price.amounts[index] })),
  });
  if (error?.code === "23505") return (await existingOrder(attempt)) ?? unavailable();
  if (error) return unavailable();

  return NextResponse.json({
    receipt: { token: attempt.key, created, method: attempt.method,
      note: attempt.note, payment: attempt.payment, lines: attempt.lines, price },
  }, { status: 201 });
}
