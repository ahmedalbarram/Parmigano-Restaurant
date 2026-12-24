import { notFound } from "next/navigation";
import { copy, readLocale } from "@/lib/locale";
import { products, parseChoice, extras, extraIds } from "@/lib/product";
import { present } from "@/lib/presentation";
import { Configurator } from "./Configurator";
import { Sheet } from "./Sheet";
import { sizes } from "@/lib/catalog";

export type DetailRoute = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
export async function Details({
  params,
  searchParams,
  modal = false,
}: DetailRoute & { modal?: boolean }) {
  const locale = await readLocale(params);
  const { slug } = await params;
  const product = products.find((p) => p.id === slug);
  if (!product) notFound();
  const { t, price, other } = copy(locale);
  const item = present(locale, product);
  const initial = parseChoice(product, await searchParams);
  const body = (
    <Configurator
      product={product}
      item={item}
      locale={locale}
      modal={modal}
      initial={initial}
      labels={{
        back: t("back"),
        close: t("close"),
        language: t("language"),
        other,
        sizeLabel: t("sizeLabel"),
        sizes: sizes.map(
          (cm, i) => t(i ? "large" : "small") + " · " + t("size", { cm }),
        ),
        extras: t("extras"),
        options: extraIds.map((id) => ({
          id,
          label: t(`extraNames.${id}`),
          amount: price(extras[id]),
        })),
        quantity: t("quantity"),
        increase: t("increase"),
        decrease: t("decrease"),
        total: t("total"),
        preview: t("preview"),
        allergens: t("allergens"),
        note: t("allergenNote"),
        copy: t("copy"),
        copied: t("copied"),
        failed: t("copyFailed"),
        soldOut: t("soldOut"),
        currency: t("currency", { amount: "%s" }),
      }}
    />
  );
  return modal ? (
    <Sheet id={item.id} closeLabel={t("close")}>
      {body}
    </Sheet>
  ) : (
    <main id="main" className="wrap product-page">
      {body}
    </main>
  );
}
