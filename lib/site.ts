import type { Metadata } from "next";
import { content } from "./content";

/** Public address: SITE_URL if set, otherwise the Vercel production domain. */
export function getSiteUrl() {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const url = process.env.SITE_URL?.trim() || (vercel ? `https://${vercel}` : "http://localhost:3000");
  return url.replace(/\/+$/, "");
}

/** Safely embed structured data (JSON-LD) in a <script> tag. */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

const { profile } = content;
export const homeTitle = `${profile.name} | ${profile.role}`;

/** Title, description, canonical URL and share-preview data for a page. */
export function pageMetadata(path: string, title: string, description: string): Metadata {
  const full = path === "/" ? title : `${title} | ${profile.name}`;
  const images = [{ url: "/opengraph-image", width: 1200, height: 630, alt: homeTitle }];
  return {
    title: full,
    description,
    alternates: { canonical: path },
    openGraph: { title: full, description, url: path, type: "website", siteName: homeTitle, images },
    twitter: { card: "summary_large_image", title: full, description, images },
  };
}
