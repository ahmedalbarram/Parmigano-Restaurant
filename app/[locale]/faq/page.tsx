import { copy, readLocale, type PageProps } from "@/lib/locale";
import {
  fetchOpeningHoursFromDb,
  fetchRestaurantFromDb,
} from "@/lib/supabase-repo";
import { FaqExperience } from "@/components/FaqExperience";

export const revalidate = 60;

export default async function FaqPage({ params }: PageProps) {
  const locale = await readLocale(params);
  const { root } = copy(locale);
  const isAr = locale === "ar";
  const [{ data: restaurant }, { hours: hoursList }] = await Promise.all([
    fetchRestaurantFromDb(),
    fetchOpeningHoursFromDb(),
  ]);
  const hours = hoursList[0];

  return (
    <FaqExperience
      locale={locale}
      root={root}
      address={restaurant.location.address}
      landmark={restaurant.location.landmark}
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
      hoursNote={
        hours
          ? isAr
            ? hours.alternateNoteAr
            : hours.alternateNoteEn
          : ""
      }
      talabatUrl={restaurant.officialLinks.talabat}
    />
  );
}
