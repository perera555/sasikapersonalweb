import type { MetadataRoute } from "next";
import { allPages } from "@/lib/navigation";
import { getSiteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", ...allPages.map((p) => p.href)].map((path) => ({ url: `${getSiteUrl()}${path}` }));
}
