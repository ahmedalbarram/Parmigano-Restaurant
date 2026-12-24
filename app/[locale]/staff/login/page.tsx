import { redirect } from "next/navigation";
import { copy, readLocale, type PageProps } from "@/lib/locale";
import { getAuthenticatedStaff } from "@/lib/supabase/server";
import { StaffLoginForm } from "@/components/StaffLoginForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps) {
  const locale = await readLocale(params);
  const isAr = locale === "ar";
  return {
    title: isAr
      ? "تسجيل دخول الموظفين | بارميجانو"
      : "Staff Login | Parmejano",
    robots: { index: false, follow: false },
  };
}

export default async function StaffLoginPage({ params }: PageProps) {
  const locale = await readLocale(params);
  const { root } = copy(locale);
  const { userEmail, staff } = await getAuthenticatedStaff();

  if (staff) {
    redirect(`${root}/staff`);
  }

  return (
    <StaffLoginForm
      locale={locale}
      root={root}
      unauthorizedEmail={userEmail}
    />
  );
}
