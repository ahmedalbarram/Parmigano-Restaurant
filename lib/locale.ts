import { createTranslator } from "next-intl";
import { notFound } from "next/navigation";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";
import { products, type Slug } from "./product";

export function cartLabels(locale: Locale) {
  const messages = locale === "ar" ? ar : en;
  const names = Object.fromEntries(
    products.map((p) => [p.id, messages.items[p.id].name]),
  ) as Record<Slug, string>;
  return {
    builder: messages.builder,
    order: messages.order,
    extraNames: messages.extraNames,
    names,
    currency: messages.currency.replace("{amount}", "%s"),
  };
}

export type Locale = "ar" | "en";
export type PageProps = { params: Promise<{ locale: string }> };
export async function readLocale(params: PageProps["params"]): Promise<Locale> {
  const { locale } = await params;
  if (locale !== "ar" && locale !== "en") notFound();
  return locale;
}

export function copy(locale: Locale) {
  const t = createTranslator({ locale, messages: locale === "ar" ? ar : en });
  const price = (piastres: number) =>
    t("currency", { amount: String(piastres / 100) });
  return { t, price, root: "/" + locale, other: locale === "ar" ? "en" : "ar" };
}
