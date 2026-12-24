import type { MetadataRoute } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3210";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/menu", "/build", "/about", "/contact", "/reservations", "/faq"];
  const locales = ["ar", "en"];
  const now = new Date();

  return locales.flatMap((locale) =>
    routes.map((route) => ({
      url: `${BASE_URL}/${locale}${route}`,
      lastModified: now,
      changeFrequency: route === "/menu" ? "weekly" : "monthly",
      priority: route === "" ? 1 : route === "/menu" ? 0.9 : 0.7,
    })),
  );
}
