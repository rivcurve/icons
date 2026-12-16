import type { MetadataRoute } from "next";
import { icons } from "@/lib/catalog";
import { siteOrigin } from "@/lib/site-metadata";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/docs/", ...icons.map(({ name }) => `/icons/${name}/`)];
  return pages.map((path) => ({ url: siteOrigin + path }));
}
