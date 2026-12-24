import { ParmejanoMenu } from "@/components/ParmejanoMenu";
import {
  fetchCategoriesFromDb,
  fetchProductsFromDb,
} from "@/lib/supabase-repo";
import { copy, readLocale, type PageProps } from "@/lib/locale";

export async function generateMetadata({ params }: PageProps) {
  const { t } = copy(await readLocale(params));
  return { title: t("menu") + " · " + t("brand") };
}

export default async function Menu({
  params,
  searchParams,
}: PageProps & {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const locale = await readLocale(params);
  const { root } = copy(locale);
  const { q, group, view } = await searchParams;
  const [{ categories }, { products }] = await Promise.all([
    fetchCategoriesFromDb(),
    fetchProductsFromDb(),
  ]);

  return (
    <ParmejanoMenu
      locale={locale}
      root={root}
      categories={categories}
      products={products}
      initialCompact={view === "compact"}
      initialSearch={typeof q === "string" ? q.slice(0, 80) : ""}
      initialGroup={typeof group === "string" ? group : ""}
    />
  );
}
