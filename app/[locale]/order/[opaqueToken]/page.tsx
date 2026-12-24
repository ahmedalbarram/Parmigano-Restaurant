import { LocalReceipt } from "@/components/Receipt";
import { copy, readLocale } from "@/lib/locale";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";
type Props = { params: Promise<{ locale: string; opaqueToken: string }> };
export async function generateMetadata({ params }: Props) {
  const { t } = copy(await readLocale(params));
  return {
    title: t("order.receipt") + " · " + t("brand"),
    robots: { index: false, follow: false },
  };
}
export default async function OrderPage({ params }: Props) {
  const locale = await readLocale(params);
  const { opaqueToken } = await params;
  const dict = locale === "ar" ? ar : en;
  return (
    <main id="main" className="wrap receipt-page">
      <LocalReceipt token={opaqueToken} staffLabels={dict.staff} />
    </main>
  );
}
