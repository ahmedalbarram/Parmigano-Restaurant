import { copy, readLocale, type PageProps } from "@/lib/locale";
import {
  fetchMediaAssetsFromDb,
  fetchOpeningHoursFromDb,
  fetchRestaurantFromDb,
} from "@/lib/supabase-repo";
import { ReservationsExperience } from "@/components/ReservationsExperience";

export const revalidate = 60;

export default async function ReservationsPage({ params }: PageProps) {
  const locale = await readLocale(params);
  const { root } = copy(locale);
  const isAr = locale === "ar";
  const [{ data: restaurant }, { hours: hoursList }, { photos }] =
    await Promise.all([
      fetchRestaurantFromDb(),
      fetchOpeningHoursFromDb(),
      fetchMediaAssetsFromDb(),
    ]);
  const hours = hoursList[0];

  return (
    <ReservationsExperience
      locale={locale}
      root={root}
      brandName={restaurant.brandName}
      arabicName={restaurant.arabicName}
      address={restaurant.location.address}
      phoneLocal={restaurant.contact.phoneLocal}
      phoneHref={restaurant.contact.phoneHref}
      hoursLabel={
        hours
          ? isAr
            ? hours.reportedLabelAr
            : hours.reportedLabelEn
          : isAr
            ? "قيد التأكيد"
            : "Pending confirmation"
      }
      photos={photos}
    />
  );
}
