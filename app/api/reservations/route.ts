import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseClient } from "@/lib/supabase";

const reservationSchema = z.object({
  referenceCode: z.string().trim().min(4).max(32),
  guestName: z.string().trim().min(2).max(100),
  guestPhone: z.string().trim().min(7).max(25),
  partySize: z.number().int().min(1).max(20),
  seating: z.enum(["indoor", "family", "quick"]),
  occasion: z.enum(["casual", "birthday", "gathering", "date"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().trim().min(3).max(10),
  notes: z.string().trim().max(500).optional(),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = reservationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", issues: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const supabase = getSupabaseClient();
  let storedInDb = false;

  if (supabase) {
    const { error } = await supabase.from("reservations").insert({
      reference_code: parsed.data.referenceCode,
      guest_name: parsed.data.guestName,
      guest_phone: parsed.data.guestPhone,
      party_size: parsed.data.partySize,
      seating: parsed.data.seating,
      occasion: parsed.data.occasion,
      reservation_date: parsed.data.date,
      reservation_time: parsed.data.time,
      notes: parsed.data.notes || null,
      status: "pending",
    });
    if (error) {
      return NextResponse.json(
        { error: "Failed to save reservation request." },
        { status: 500 },
      );
    }
    storedInDb = true;
  }

  return NextResponse.json(
    { ok: true, storedInDb, referenceCode: parsed.data.referenceCode },
    { status: 201 },
  );
}
