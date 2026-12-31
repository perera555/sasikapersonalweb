import { readdirSync } from "node:fs";
import path from "node:path";

// Travel photos and videos.
//
// Each folder in public/travel is one place, e.g. "public/travel/Thailand".
// Put photos (.jpg .jpeg .png .webp) and short videos (.mp4 .webm) inside it and
// they appear on the website by themselves. The file name becomes the caption:
// "angkor-wat.jpg" → "angkor wat".

/** Optional: a sentence shown under a place's name. */
const notes: Record<string, string> = {
  "Sri Lanka": "Home, and where I spent two years planning trips for hostel guests.",
  Cambodia: "Where I live and work now, in Phnom Penh.",
};

/** Optional: YouTube videos. The id is the part after "v=" in the video's address. */
const youtube: { place: string; id: string; caption: string }[] = [];

export type Media = { kind: "photo" | "video" | "youtube"; src: string; caption: string };
export type Place = { name: string; note?: string; media: Media[] };

const ROOT = path.join(process.cwd(), "public", "travel");
const PHOTO = /\.(jpe?g|png|webp)$/i;
const VIDEO = /\.(mp4|webm)$/i;

function readPlace(name: string): Place {
  const files = readdirSync(path.join(ROOT, name)).filter((f) => PHOTO.test(f) || VIDEO.test(f)).sort();
  return {
    name,
    note: notes[name],
    media: [
      ...files.map((f) => ({
        kind: PHOTO.test(f) ? ("photo" as const) : ("video" as const),
        src: `/travel/${encodeURIComponent(name)}/${encodeURIComponent(f)}`,
        caption: f.replace(/\.\w+$/, "").replace(/[-_]+/g, " "),
      })),
      ...youtube.filter((v) => v.place === name).map((v) => ({ kind: "youtube" as const, src: v.id, caption: v.caption })),
    ],
  };
}

export const places: Place[] = readdirSync(ROOT, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => readPlace(d.name))
  .sort((a, b) => b.media.length - a.media.length || a.name.localeCompare(b.name));
