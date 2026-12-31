import { ImageResponse } from "next/og";
import { OgCard, ogSize } from "@/components/og-card";
import { content } from "@/lib/content";
import { homeTitle } from "@/lib/site";

// The picture shown when the website is shared on LinkedIn, WhatsApp, etc.
export const alt = homeTitle;
export const size = ogSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  const p = content.profile;
  return new ImageResponse(<OgCard kicker={p.role} title={p.name} subtitle={p.focus} initials={p.initials} footer={p.location} />, size);
}
