import { redirect } from "next/navigation";
import { copy, readLocale, type PageProps } from "@/lib/locale";
import { getAuthenticatedStaff } from "@/lib/supabase/server";
import { StaffLoginForm } from "@/components/StaffLoginForm";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  return {
    title: "Admin | Parmejano",
    robots: { index: false, follow: false },
  };
}

export default async function AdminLoginPage({ params }: PageProps) {
  const locale = await readLocale(params);
  const { root } = copy(locale);
  const { userEmail, staff } = await getAuthenticatedStaff();
  if (staff?.role === "admin") redirect(`${root}/admin`);
  return (
    <StaffLoginForm
      locale={locale}
      root={root}
      portal="admin"
      unauthorizedEmail={userEmail}
    />
  );
}
