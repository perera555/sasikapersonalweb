import { ImageResponse } from "next/og";
import { OgCard, ogSize } from "@/components/og-card";
import { getContent } from "@/lib/content";

// The picture shown when the website is shared on LinkedIn, WhatsApp, etc.
export const alt = "Shasika Perera";
export const size = ogSize;
export const contentType = "image/png";

export default async function OpengraphImage() {
  const p = (await getContent()).profile;
  return new ImageResponse(<OgCard kicker={p.role} title={p.name} subtitle={p.focus} initials={p.initials} footer={p.location} />, size);
}
