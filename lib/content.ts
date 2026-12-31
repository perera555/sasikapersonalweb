import { cacheLife, cacheTag } from "next/cache";
import { defaultContent, type Media, type Post, type SiteContent } from "./default-content";
import { isUpload, readDoc } from "./store";

export const CONTENT_TAG = "site-content";

/** The website's text: what was saved in /admin, or the starting text. */
export async function getContent(): Promise<SiteContent> {
  "use cache";
  cacheLife("max");
  cacheTag(CONTENT_TAG);
  const saved = await readDoc("site");
  return saved ? sanitizeContent(saved) : defaultContent;
}

/** Posts visitors can see, newest first. */
export async function getPosts(): Promise<Post[]> {
  return (await getContent()).posts.filter((p) => p.published).sort((a, b) => b.date.localeCompare(a.date));
}

/* Turns any input into valid SiteContent: wrong types become empty, blank items are dropped. */

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === "object" && !Array.isArray(v) ? (v as Obj) : {});
const str = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const strings = (v: unknown, max = 1000) => (Array.isArray(v) ? v.slice(0, 50).map((s) => str(s, max)).filter(Boolean) : []);
const items = <T,>(v: unknown, map: (o: Obj) => T, keep: (t: T) => unknown, max = 60) =>
  Array.isArray(v) ? v.slice(0, max).map((x) => map(obj(x))).filter(keep) : [];

// Links must be https (blocks "javascript:"); pictures must be ours.
const link = (v: unknown) => (/^https:\/\/\S+$/i.test(str(v)) ? str(v) : "");
const picture = (v: unknown) => (isUpload(str(v, 500)) ? str(v, 500) : defaultContent.profile.photo);

function media(o: Obj): Media {
  const kind = o.kind === "video" || o.kind === "youtube" ? o.kind : "photo";
  const src = str(o.src, 500);
  const valid = kind === "youtube" ? /^[\w-]{11}$/.test(src) : isUpload(src);
  return { kind, src: valid ? src : "", caption: str(o.caption) };
}

const slugify = (s: string) =>
  s.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

function posts(v: unknown): Post[] {
  const taken = new Set<string>();
  return items(
    v,
    (o) => {
      const title = str(o.title, 200);
      const base = slugify(str(o.slug, 100)) || slugify(title) || "post";
      let slug = base;
      for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
      if (title) taken.add(slug);
      const cover = str(o.cover, 500);
      return {
        slug,
        title,
        date: /^\d{4}-\d{2}-\d{2}$/.test(str(o.date)) ? str(o.date) : new Date().toISOString().slice(0, 10),
        excerpt: str(o.excerpt, 400),
        cover: isUpload(cover) ? cover : "",
        body: str(o.body, 50_000),
        published: o.published === true,
      };
    },
    (p) => p.title,
    500,
  );
}

export function sanitizeContent(input: unknown): SiteContent {
  const c = obj(input);
  const p = obj(c.profile);
  const about = obj(c.about);
  const contact = obj(c.contact);
  return {
    profile: {
      name: str(p.name, 80),
      initials: str(p.initials, 4),
      role: str(p.role, 120),
      focus: str(p.focus, 120),
      company: str(p.company, 200),
      location: str(p.location, 120),
      nationality: str(p.nationality, 60),
      email: str(p.email, 200),
      // Text saved before this field existed gets the starting number; an emptied field stays empty.
      whatsapp: typeof p.whatsapp === "string" ? str(p.whatsapp, 30).replace(/[^\d+ ]/g, "") : defaultContent.profile.whatsapp,
      linkedin: link(p.linkedin) || defaultContent.profile.linkedin,
      photo: picture(p.photo),
      tagline: str(p.tagline, 500),
    },
    about: { heading: str(about.heading), paragraphs: strings(about.paragraphs, 3000) },
    stats: items(c.stats, (o) => ({ value: str(o.value, 20), label: str(o.label, 80) }), (s) => s.value),
    experience: items(
      c.experience,
      (o) => ({ title: str(o.title), company: str(o.company), location: str(o.location), period: str(o.period, 80), points: strings(o.points) }),
      (j) => j.title,
    ),
    education: items(
      c.education,
      (o) => ({ title: str(o.title), school: str(o.school), period: str(o.period, 80), detail: str(o.detail, 1000) }),
      (d) => d.title,
    ),
    certifications: items(c.certifications, (o) => ({ title: str(o.title), detail: str(o.detail) }), (x) => x.title),
    skillGroups: items(c.skillGroups, (o) => ({ name: str(o.name, 80), skills: strings(o.skills, 100) }), (g) => g.name),
    languages: items(c.languages, (o) => ({ name: str(o.name, 60), level: str(o.level, 60) }), (l) => l.name),
    travel: items(
      c.travel,
      (o) => ({ name: str(o.name, 80), note: str(o.note, 500), media: items(o.media, media, (m) => m.src, 200) }),
      (x) => x.name,
    ),
    posts: posts(c.posts),
    contact: { heading: str(contact.heading), text: str(contact.text, 500) },
  };
}
