import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const locale = url.searchParams.get("locale") === "en" ? "en" : "ar";
  const code = url.searchParams.get("code");
  const supabase = code ? await createSupabaseServerClient() : null;
  const result = code && supabase ? await supabase.auth.exchangeCodeForSession(code) : null;
  const target = result && !result.error ? "" : "/login?error=link";
  return NextResponse.redirect(new URL("/" + locale + "/account" + target, url));
}
