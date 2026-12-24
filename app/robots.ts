import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  // Unofficial demo mode: keep indexing disabled until owner approves production launch.
  return {
    rules: [
      {
        userAgent: "*",
        disallow: ["/"],
      },
    ],
  };
}
