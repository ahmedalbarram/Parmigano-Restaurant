import { copy, type Locale } from "./locale";
import {
  allergens,
  categoryOf,
  normalizeSearch,
  soldOut,
  type Product,
} from "./product";
import { sizes, isPizza } from "./catalog";

export function present(locale: Locale, product: Product) {
  const { t, price } = copy(locale);
  const alternate = copy(locale === "ar" ? "en" : "ar").t;
  const { id } = product;
  const name = t(`items.${id}.name`),
    ingredients = t(`items.${id}.ingredients`);
  const group = categoryOf(id);
  return {
    id,
    group,
    name,
    ingredients,
    alt: t(`items.${id}.alt`),
    soldOut: soldOut.includes(id),
    flags: allergens[id].map((key) => t(`allergenNames.${key}`)),
    search: normalizeSearch(
      [
        name,
        ingredients,
        alternate(`items.${id}.name`),
        alternate(`items.${id}.ingredients`),
        t(group),
        alternate(group),
      ].join(" "),
    ),
    variants: product.prices.map((p, i) => ({
      label: isPizza(product) ? t("size", { cm: sizes[i] }) : "",
      price: price(p),
    })),
  };
}
export type DisplayProduct = ReturnType<typeof present>;
export type ShowcaseItem = Omit<DisplayProduct, "id" | "group"> & {
  id: string;
  group: string;
  imageSrc?: string;
  badgeKind?: "best" | "hot" | "new";
  groupLabel?: string;
  note?: string;
};
