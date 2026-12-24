import type { NextRequest } from "next/server";
import { updateSupabaseSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return await updateSupabaseSession(request);
}

export const config = {
  matcher: [
    "/ar/staff/:path*",
    "/en/staff/:path*",
    "/ar/admin/:path*",
    "/en/admin/:path*",
    "/api/staff/:path*",
    "/api/admin/:path*",
    "/ar/account/:path*",
    "/en/account/:path*",
    "/api/orders",
    "/auth/:path*",
  ],
};
