import { redirect } from "next/navigation";
import { CustomerLogin } from "@/components/CustomerLogin";
import { customerCopy } from "@/lib/customer-account";
import { readLocale, type PageProps } from "@/lib/locale";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function CustomerLoginPage({ params, searchParams }: PageProps & {
  searchParams: Promise<{ error?: string }>;
}) {
  const locale = await readLocale(params);
  const supabase = await createSupabaseServerClient();
  const identity = await supabase?.auth.getUser();
  if (identity?.data.user) redirect("/" + locale + "/account");
  const { error } = await searchParams;
  return <main className="wrap customer-area" id="main">
    <CustomerLogin locale={locale} labels={customerCopy[locale]} invalidLink={error === "link"} />
  </main>;
}
