import { orderSchema } from "@/lib/demo-order";
import { currentOrderQuote } from "@/lib/order-persistence";

// A preview only. Confirmation checks these prices again before saving.
export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return new Response(null, { status: 415 });
  const body = await request.text();
  if (body.length > 128000) return new Response(null, { status: 413 });
  let input: unknown;
  try {
    input = JSON.parse(body);
  } catch {
    return Response.json({ error: "unavailable" }, { status: 400 });
  }
  const parsed = orderSchema.safeParse(input);
  if (!parsed.success) return Response.json({ error: "unavailable" }, { status: 422 });
  const result = await currentOrderQuote(parsed.data);
  return Response.json(result, {
    status: result.error === "storage" ? 503 : result.error ? 422 : 200,
    headers: { "Cache-Control": "no-store" },
  });
}
