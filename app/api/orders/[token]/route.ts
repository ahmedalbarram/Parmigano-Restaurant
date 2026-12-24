import { NextResponse } from "next/server";
import { z } from "zod";
import { unpackOrderItems } from "@/lib/demo-order";
import { legacyAmounts, readStoredOrder } from "@/lib/order-persistence";

export async function GET(
  _req: Request,
  context: { params: Promise<{ token: string }> },
) {
  const { token } = await context.params;
  if (!z.uuidv4().safeParse(token).success) {
    return NextResponse.json({ error: "Invalid order token." }, { status: 400 });
  }

  const { data: row, error } = await readStoredOrder(token);
  if (error) {
    return NextResponse.json(
      { error: "Could not retrieve the order." },
      { status: 503 },
    );
  }

  if (!row) {
    return NextResponse.json(
      { error: "Order receipt not found." },
      { status: 404 },
    );
  }

  const items = unpackOrderItems(row.items);
  const lines = items?.lines ?? [];
  const amounts = items?.amounts ?? legacyAmounts(lines);

  return NextResponse.json(
    {
      source: "supabase",
      order: {
        token: row.order_token,
        status: row.status,
        method: row.method,
        note: row.note,
        payment: row.payment_method,
        created: row.created_at,
        updated: row.updated_at,
        cancelReason: row.cancel_reason,
        lines,
        price: {
          amounts,
          subtotal: row.subtotal_piastres,
          fee: row.fee_piastres,
          total: row.total_piastres,
        },
      },
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
