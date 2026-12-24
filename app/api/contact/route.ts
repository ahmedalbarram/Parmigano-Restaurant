import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseClient } from "@/lib/supabase";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(25),
  message: z.string().trim().min(5).max(1000),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const supabase = getSupabaseClient();
  let storedInDb = false;

  if (supabase) {
    const { error } = await supabase.from("contact_messages").insert({
      name: parsed.data.name,
      phone: parsed.data.phone,
      message: parsed.data.message,
    });
    if (error) {
      return NextResponse.json(
        { error: "Failed to save message to database." },
        { status: 500 },
      );
    }
    storedInDb = true;
  }

  return NextResponse.json(
    {
      ok: true,
      storedInDb,
      receivedAt: new Date().toISOString(),
    },
    { status: 201 },
  );
}
