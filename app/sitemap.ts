import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/content";
import { allPages } from "@/lib/navigation";
import { getSiteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = (await getPosts()).map((p) => `/blog/${p.slug}`);
  return ["", ...allPages.map((p) => p.href), ...posts].map((path) => ({ url: `${getSiteUrl()}${path}` }));
}
