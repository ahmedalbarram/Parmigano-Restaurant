import restaurantData from "../data/restaurant.json";
import categoriesData from "../data/categories.json";
import menuData from "../data/menu.json";
import toppingsData from "../data/toppings.json";
import openingHoursData from "../data/opening-hours.json";
import socialLinksData from "../data/social-links.json";
import featureFlagsData from "../data/feature-flags.json";
import sourcesData from "../data/sources.json";

export type VerificationStatus =
  | "published_reference"
  | "conflicting"
  | "unverified"
  | "owner_confirmed"
  | "outdated";

export type ParmejanoProduct = (typeof menuData)[number];
export type ParmejanoCategory = (typeof categoriesData)[number];
export type ParmejanoTopping = (typeof toppingsData)[number];

export const restaurant = restaurantData;
export const parmejanoCategories = categoriesData;
export const parmejanoMenu = menuData;
export const parmejanoToppings = toppingsData;
export const parmejanoHours = openingHoursData;
export const parmejanoSocialLinks = socialLinksData;
export const parmejanoFlags = featureFlagsData;
export const parmejanoSources = sourcesData;

export function publishedProducts(includeUnpublished = false) {
  return includeUnpublished || parmejanoFlags.publishUnverifiedProducts
    ? parmejanoMenu
    : parmejanoMenu.filter((item) => item.published);
}

export function findParmejanoProduct(slug: string) {
  return publishedProducts().find((item) => item.slug === slug) ?? null;
}

export function compatibleToppingsFor(categorySlug: string) {
  return parmejanoToppings.filter((topping) =>
    topping.compatibleCategories.includes(categorySlug),
  );
}

export function formatEgp(piastres: number | null, locale: "ar" | "en") {
  if (piastres === null) return locale === "ar" ? "غير مؤكد" : "TBD";
  const amount = piastres / 100;
  return locale === "ar" ? `${amount} ج.م` : `EGP ${amount}`;
}

export function getPublicSocialLinks() {
  return Object.entries(parmejanoSocialLinks)
    .filter(
      ([, info]) =>
        info.url !== null &&
        (info.visible || parmejanoFlags.showUnverifiedSocialLinks),
    )
    .map(([key, info]) => ({ key, url: info.url as string, status: info.verificationStatus }));
}

export function effectivePricePiastres(item: ParmejanoProduct) {
  return item.confirmedPricePiastres ?? item.referencePricePiastres;
}
