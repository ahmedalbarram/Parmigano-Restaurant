import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const url = new URL(req.url);
  const rawLocale = url.searchParams.get("locale");
  const locale = rawLocale === "en" ? "en" : "ar";

  const target = url.searchParams.get("to");
  const portal = target === "customer" ? "account" : target === "admin" ? "admin" : "staff";

  const supabase = await createSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }

  return NextResponse.redirect(new URL(`/${locale}/${portal}/login`, req.url), {
    status: 303,
  });
}
