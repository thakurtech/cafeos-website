import type { MetadataRoute } from "next";
import { policies } from "@/content/legal";
import { siteUrl } from "@/lib/url";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/contact", ...Object.keys(policies).map((p) => `/${p}`)].map((path) => ({ url: siteUrl + path }));
}
