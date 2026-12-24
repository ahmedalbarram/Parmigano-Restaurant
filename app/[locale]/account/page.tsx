import Link from "next/link";
import { redirect } from "next/navigation";
import { CustomerAddresses } from "@/components/CustomerAddresses";
import { LoyaltyCard3D } from "@/components/LoyaltyCard3D";
import { customerCopy } from "@/lib/customer-account";
import { copy, readLocale, type PageProps } from "@/lib/locale";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const statuses = {
  new: ["جديد", "New"], accepted: ["اتأكد", "Accepted"],
  preparing: ["بيتحضّر", "Preparing"], ready: ["جاهز", "Ready"],
  out_for_delivery: ["في الطريق", "Out for delivery"],
  completed: ["مكتمل", "Completed"], cancelled: ["ملغي", "Cancelled"],
} as const;

export default async function CustomerAccount({ params }: PageProps) {
  const locale = await readLocale(params);
  const { root, price } = copy(locale);
  const labels = customerCopy[locale];
  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect(root + "/account/login");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(root + "/account/login");

  const [orders, addresses] = await Promise.all([
    supabase.from("orders").select("order_token, status, total_piastres, created_at")
      .eq("customer_auth_id", user.id).order("created_at", { ascending: false }).limit(50),
    supabase.from("customer_saved_addresses").select("id,label,address")
      .eq("customer_auth_id", user.id).order("created_at", { ascending: false }),
  ]);
  const date = new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-EG", {
    dateStyle: "medium", timeZone: "Africa/Cairo",
  });

  return <main id="main" className="wrap customer-area">
    <div className="customer-head">
      <div><h1>{labels.account}</h1><bdi>{user.email || user.phone}</bdi></div>
      <form method="post" action={`/auth/signout?locale=${locale}&to=customer`}>
        <button className="customer-logout" type="submit">{labels.signout}</button>
      </form>
    </div>
    <LoyaltyCard3D
      locale={locale}
      memberName={user.email || user.phone || "Parmejano Guest"}
      ordersCount={orders.data?.length ?? 0}
    />
    <div className="customer-grid">
      <section className="customer-card">
        <h2>{labels.orders}</h2>
        {orders.error ? <p role="alert">{labels.storageError}</p> :
          orders.data.length === 0 ? <p>{labels.noOrders}</p> :
          <ul className="customer-list">
            {orders.data.map(order => {
              const status = statuses[order.status as keyof typeof statuses]?.[locale === "ar" ? 0 : 1] ?? order.status;
              return <li key={order.order_token}>
                <div>
                  <strong>{status}</strong>
                  <p>{date.format(new Date(order.created_at))} · <bdi>{price(order.total_piastres)}</bdi></p>
                </div>
                <Link className="customer-receipt" href={root + "/order/" + order.order_token}>{labels.receipt}</Link>
              </li>;
            })}
          </ul>}
      </section>
      <section className="customer-card">
        <h2>{labels.addresses}</h2>
        {addresses.error ? <p role="alert">{labels.storageError}</p> :
          <CustomerAddresses addresses={addresses.data} labels={labels} />}
      </section>
    </div>
  </main>;
}
