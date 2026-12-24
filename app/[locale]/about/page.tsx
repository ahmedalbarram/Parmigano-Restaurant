import { copy, readLocale, type PageProps } from "@/lib/locale";
import {
  fetchCategoriesFromDb,
  fetchMediaAssetsFromDb,
  fetchProductsFromDb,
  fetchRestaurantFromDb,
} from "@/lib/supabase-repo";
import { AboutExperience } from "@/components/AboutExperience";

export const revalidate = 60;

export default async function AboutPage({ params }: PageProps) {
  const locale = await readLocale(params);
  const { root } = copy(locale);
  const isAr = locale === "ar";
  const [{ data: restaurant }, { categories }, { products }, { photos }] =
    await Promise.all([
      fetchRestaurantFromDb(),
      fetchCategoriesFromDb(),
      fetchProductsFromDb(),
      fetchMediaAssetsFromDb(),
    ]);

  const categoryStats = categories
    .map((category) => ({
      slug: category.slug,
      nameAr: category.nameAr,
      nameEn: category.nameEn,
      count: products.filter((item) => item.category === category.slug).length,
    }))
    .filter((cat) => cat.count > 0);

  return (
    <AboutExperience
      locale={locale}
      root={root}
      brandName={restaurant.brandName}
      arabicName={restaurant.arabicName}
      tagline={isAr ? restaurant.tagline.ar : restaurant.tagline.en}
      intro={isAr ? restaurant.suggestedIntro.ar : restaurant.suggestedIntro.en}
      specialization={
        isAr ? "بيتزا نابوليتان إيطالية" : restaurant.specialization
      }
      address={restaurant.location.address}
      landmark={restaurant.location.landmark}
      avgSpendLabel={`EGP ${restaurant.averageSpendPerPersonEgp.min}–${restaurant.averageSpendPerPersonEgp.max}`}
      mapsUrl={restaurant.officialLinks.googleMaps}
      talabatUrl={restaurant.officialLinks.talabat}
      heylinkUrl={restaurant.officialLinks.heylink}
      totalProducts={products.length}
      services={restaurant.reportedServices}
      keywords={restaurant.keywords}
      categoryStats={categoryStats}
      statusLabel={
        isAr ? restaurant.projectStatus.labelAr : restaurant.projectStatus.labelEn
      }
      lastReviewedDate={restaurant.projectStatus.lastReviewedDate}
      isDemo={restaurant.featureFlags?.demoMode ?? true}
      photos={photos}
    />
  );
}
