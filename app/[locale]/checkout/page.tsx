import { Checkout } from "@/components/Checkout";
import { readLocale, copy, type PageProps } from "@/lib/locale";
export async function generateMetadata({ params }: PageProps) {
  const { t } = copy(await readLocale(params));
  return {
    title: t("order.review") + " · " + t("brand"),
    robots: { index: false, follow: false },
  };
}
export default function CheckoutPage() {
  return (
    <main className="wrap ordering" id="main">
      <Checkout />
    </main>
  );
}
