import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export type StaffMember = {
  user_id: string;
  email: string;
  full_name: string;
  role: "admin" | "owner" | "manager" | "kitchen";
  is_active: boolean;
};

export async function createSupabaseServerClient(orderToken?: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;

  const cookieStore = await cookies();

  return createServerClient(url, key, {
    ...(orderToken ? { global: { headers: { "x-order-token": orderToken } } } : {}),
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Called from a Server Component; session refresh is handled by proxy.ts
        }
      },
    },
  });
}

export async function getAuthenticatedStaff(): Promise<{
  userEmail: string | null;
  staff: StaffMember | null;
}> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { userEmail: null, staff: null };

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return { userEmail: null, staff: null };
  }

  const { data: staff } = await supabase
    .from("staff_members")
    .select("user_id, email, full_name, role, is_active")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  return {
    userEmail: user.email ?? null,
    staff: (staff as StaffMember | null) ?? null,
  };
}
