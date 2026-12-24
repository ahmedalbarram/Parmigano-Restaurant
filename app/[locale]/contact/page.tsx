import { readLocale, type PageProps } from "@/lib/locale";
import {
  extractPublicSocialLinks,
  fetchMediaAssetsFromDb,
  fetchOpeningHoursFromDb,
  fetchRestaurantFromDb,
} from "@/lib/supabase-repo";
import { ContactExperience } from "@/components/ContactExperience";

export const revalidate = 60;

export default async function ContactPage({ params }: PageProps) {
  const locale = await readLocale(params);
  const isAr = locale === "ar";
  const [{ data: restaurant }, { hours: hoursList }, { photos }] =
    await Promise.all([
      fetchRestaurantFromDb(),
      fetchOpeningHoursFromDb(),
      fetchMediaAssetsFromDb(),
    ]);
  const hours = hoursList[0];

  return (
    <ContactExperience
      locale={locale}
      address={restaurant.location.address}
      landmark={restaurant.location.landmark}
      postalCode={restaurant.location.postalCode}
      lat={restaurant.location.latitude}
      lng={restaurant.location.longitude}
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
      hoursConflictNote={
        hours ? (isAr ? hours.alternateNoteAr : hours.alternateNoteEn) : ""
      }
      mapsUrl={restaurant.officialLinks.googleMaps}
      talabatUrl={restaurant.officialLinks.talabat}
      heylinkUrl={restaurant.officialLinks.heylink}
      publicLinks={extractPublicSocialLinks(restaurant)}
      photos={photos}
    />
  );
}
