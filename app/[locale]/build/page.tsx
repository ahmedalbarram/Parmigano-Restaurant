import { readLocale, type PageProps } from "@/lib/locale";
import { parseBuilderQuery } from "@/lib/builder";
import { PizzaBuilder } from "@/components/PizzaBuilder";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";

export async function generateMetadata({ params }: PageProps) {
  const locale = await readLocale(params);
  const dict = locale === "ar" ? ar : en;
  return {
    title: `${dict.builder.title} · ${dict.brand}`,
    description: dict.builder.subtitle,
  };
}

export default async function BuildPage({
  params,
  searchParams,
}: PageProps & {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await readLocale(params);
  const dict = locale === "ar" ? ar : en;
  const query = await searchParams;
  const initial = parseBuilderQuery(query);
  return (
    <PizzaBuilder
      locale={locale}
      currency={dict.currency}
      labels={dict.builder}
      initial={initial}
      editToken={typeof query.edit === "string" && /^[0-9-]{7,50}$/.test(query.edit) ? query.edit : ""}
      initialQuantity={typeof query.qty === "string" && /^(?:[1-9]|10)$/.test(query.qty) ? Number(query.qty) : 1}
    />
  );
}
