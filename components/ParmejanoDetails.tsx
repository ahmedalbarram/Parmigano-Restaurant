import { cache } from "react";
import Image from "next/image";
import { Details, type DetailRoute } from "./Details";
import { ParmejanoProduct } from "./ParmejanoProduct";
import { Sheet } from "./Sheet";
import { products as legacyProducts } from "@/lib/product";
import { copy, readLocale } from "@/lib/locale";
import { parmejanoImageFor } from "@/lib/parmejano-images";
import { fetchCategoriesFromDb, fetchProductsFromDb, fetchToppingsFromDb } from "@/lib/supabase-repo";

const catalog = cache(fetchProductsFromDb);

export async function productMetadata({ params }: DetailRoute) {
  const locale = await readLocale(params);
  const { slug } = await params;
  const { products } = await catalog();
  const product = products.find(item => item.slug === slug && item.published);
  if (!product) {
    const legacy = legacyProducts.find(entry => entry.id === slug);
    const { t } = copy(locale);
    return legacy ? { title: t(`items.${legacy.id}.name`) + " ? " + t("brand") } : {};
  }
  const ar = locale === "ar";
  const name = ar ? product.nameAr : product.nameEn;
  const ingredients = ar ? product.ingredientsAr : product.ingredientsEn;
  return {
    title: name + " · " + copy(locale).t("brand"),
    description: ingredients.length ? ingredients.join(ar ? "، " : ", ") : name,
    alternates: {
      canonical: `/${locale}/menu/${encodeURIComponent(slug)}`,
      languages: { ar: "/ar/menu/" + encodeURIComponent(slug), en: "/en/menu/" + encodeURIComponent(slug) },
    },
  };
}

export async function ParmejanoDetails({ modal = false, ...route }: DetailRoute & { modal?: boolean }) {
  const locale = await readLocale(route.params);
  const { slug } = await route.params;
  const { t, root } = copy(locale);
  const { products } = await catalog();
  const item = products.find(product => product.slug === slug && product.published);
  if (!item) return <Details {...route} modal={modal} />;
  const [{ categories }, { toppings }] = await Promise.all([fetchCategoriesFromDb(), fetchToppingsFromDb()]);
  const category = categories.find(entry => entry.slug === item.category);
  const ar = locale === "ar";
  const panel = <ParmejanoProduct modal={modal} item={{
    slug,
    name: ar ? item.nameAr : item.nameEn,
    category: slug === "tea" ? (ar ? "مشروبات ساخنة" : "Hot drinks") :
      (ar ? category?.nameAr : category?.nameEn) ?? t("menu"),
    ingredients: ar ? item.ingredientsAr : item.ingredientsEn,
    image: parmejanoImageFor(slug, item.category),
    base: item.confirmedPricePiastres ?? item.referencePricePiastres,
    reference: item.confirmedPricePiastres === null,
    unavailable: item.isAvailable === false,
    extras: toppings.filter(extra => extra.compatibleCategories.includes(item.category))
      .map(extra => ({ id: extra.id, name: ar ? extra.nameAr : extra.nameEn, price: extra.pricePiastres })),
  }} />;
  if (modal) return <Sheet id={slug} closeLabel={t("close")}>{panel}</Sheet>;

  const related = products.filter(product => product.published && product.isAvailable !== false &&
    product.category === item.category && product.slug !== slug).slice(0, 3);
  return (
    <main className="wrap pd-page" id="main">
      {panel}
      {related.length > 0 && <section className="pd-related" aria-labelledby="pd-related-title">
        <h2 id="pd-related-title">{ar ? "من نفس القسم" : "From the same category"}</h2>
        <ul>
          {related.map(product => (
            <li key={product.slug}>
              {/* Full navigation keeps related products in the page view. */}
              <a href={root + "/menu/" + encodeURIComponent(product.slug)}>
                <Image src={parmejanoImageFor(product.slug, product.category)} alt=""
                  width={128} height={104} sizes="112px" />
                <span>{ar ? product.nameAr : product.nameEn}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>}
    </main>
  );
}
