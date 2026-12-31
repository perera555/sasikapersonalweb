"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import type { Media, SiteContent } from "@/lib/default-content";
import { saveSiteContent, type FormState } from "./actions";

/* ---------------- Small form building blocks ---------------- */

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent";

function Field({
  label,
  value,
  onChange,
  multiline,
  hint,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  hint?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted">{label}</span>
      {multiline ? (
        <textarea
          rows={3}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass} mt-1`}
        />
      ) : (
        <input
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass} mt-1`}
        />
      )}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

/** Edits a list of strings as a textarea with one item per line. */
function Lines({
  label,
  value,
  onChange,
  rows = 4,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  rows?: number;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted">{label} — one per line</span>
      <textarea
        rows={rows}
        value={value.join("\n")}
        onChange={(e) => onChange(e.target.value.split("\n"))}
        className={`${inputClass} mt-1`}
      />
    </label>
  );
}

function Card({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section id={title.toLowerCase().replace(/\W+/g, "-")} className="scroll-mt-20 rounded-2xl border border-border bg-surface/90 backdrop-blur depth p-5 sm:p-6">
      <h2 className="font-semibold tracking-tight">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

/** A reorderable list of items with add / remove / move up / move down. */
function ItemList<T>({
  items,
  onChange,
  newItem,
  addLabel,
  addFirst,
  summary,
  render,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  newItem: () => T;
  addLabel: string;
  addFirst?: boolean; // new items go to the top, with the button above the list
  summary: (item: T) => string;
  render: (item: T, set: (next: T) => void) => React.ReactNode;
}) {
  const move = (from: number, to: number) => {
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    onChange(next);
  };
  const btn = "rounded-md border border-border px-2 py-1 text-xs hover:bg-background disabled:opacity-30";

  const addButton = (
    <button
      type="button"
      onClick={() => onChange(addFirst ? [newItem(), ...items] : [...items, newItem()])}
      className="w-full rounded-xl border border-dashed border-border py-2.5 text-sm text-muted hover:border-accent hover:text-accent"
    >
      + {addLabel}
    </button>
  );

  return (
    <div className="space-y-3">
      {addFirst && addButton}
      {items.map((item, i) => (
        <details key={i} className="group rounded-xl border border-border bg-background/40">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
            <span className="truncate text-sm font-medium">
              <span className="mr-2 inline-block text-muted transition-transform group-open:rotate-90">›</span>
              {summary(item) || <em className="text-muted">(empty)</em>}
            </span>
            <span className="flex shrink-0 gap-1" onClick={(e) => e.preventDefault()}>
              <button type="button" className={btn} disabled={i === 0} onClick={() => move(i, i - 1)} aria-label="Move up">
                ↑
              </button>
              <button
                type="button"
                className={btn}
                disabled={i === items.length - 1}
                onClick={() => move(i, i + 1)}
                aria-label="Move down"
              >
                ↓
              </button>
              <button
                type="button"
                className={`${btn} text-red-600`}
                onClick={() => {
                  if (confirm("Remove this item?")) onChange(items.filter((_, j) => j !== i));
                }}
              >
                Remove
              </button>
            </span>
          </summary>
          <div className="space-y-4 border-t border-border p-4">
            {render(item, (nextItem) => onChange(items.map((x, j) => (j === i ? nextItem : x))))}
          </div>
        </details>
      ))}
      {!addFirst && addButton}
    </div>
  );
}

const grid2 = "grid gap-4 sm:grid-cols-2";

/* ---------------- Uploads ---------------- */

const PHOTO_MAX_SIDE = 2000;

/** Shrinks a photo in the browser. This also removes hidden data such as the GPS location. */
async function preparePhoto(file: File): Promise<File> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error(`${file.name}: this photo type can't be opened. Please use JPG or PNG.`);
  }
  const scale = Math.min(1, PHOTO_MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; // JPG has no transparency
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.85));
  if (!blob) throw new Error(`${file.name}: could not read this photo.`);
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

function Uploader({
  label,
  accept,
  multiple,
  onUploaded,
}: {
  label: string;
  accept: string;
  multiple?: boolean;
  onUploaded: (items: Media[]) => void;
}) {
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  // Uploads take a while: use the newest callback, so edits made meanwhile aren't lost.
  const latest = useRef(onUploaded);
  useEffect(() => {
    latest.current = onUploaded;
  });

  async function send(files: File[]) {
    setError("");
    const done: Media[] = [];
    try {
      for (const [i, file] of files.entries()) {
        const isVideo = file.type.startsWith("video/");
        const count = files.length > 1 ? ` ${i + 1} of ${files.length}` : "";
        setStatus(`Uploading${count}…`);
        const body = isVideo ? file : await preparePhoto(file);
        const ext = isVideo ? (file.type === "video/webm" ? "webm" : "mp4") : "jpg";
        const res = await upload(`media/${isVideo ? "video" : "photo"}.${ext}`, body, {
          access: "public",
          handleUploadUrl: "/api/upload",
          contentType: body.type,
          multipart: body.size > 20 * 1024 * 1024,
          onUploadProgress: (p) => setStatus(`Uploading${count}… ${Math.round(p.percentage)}%`),
        });
        done.push({ kind: isVideo ? "video" : "photo", src: res.url, caption: "" });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed. Please try again.");
    }
    setStatus("");
    if (done.length) latest.current(done);
  }

  return (
    <label className="block rounded-lg border border-dashed border-border p-3">
      <span className="text-xs font-medium text-muted">{label}</span>
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={status !== ""}
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          if (files.length) send(files);
        }}
        className="mt-2 block w-full text-xs file:mr-3 file:rounded-md file:border-0 file:bg-accent-soft file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-accent"
      />
      <span role="status" className="mt-1 block text-xs text-muted">
        {error ? <span className="text-red-600">{error}</span> : status || "Press Save after uploading."}
      </span>
    </label>
  );
}

function Preview({ m }: { m: Media }) {
  const cls = "h-32 w-44 rounded-lg bg-accent-soft object-cover";
  if (m.kind === "video") return <video src={m.src} controls preload="metadata" className={cls} />;
  // eslint-disable-next-line @next/next/no-img-element
  if (m.kind === "photo") return <img src={m.src} alt="" className={cls} />;
  return null;
}

/** "https://youtu.be/abc…", "…/watch?v=abc…" or a plain id → the video id */
const youtubeId = (v: string) => /(?:v=|youtu\.be\/|shorts\/|embed\/|^)([\w-]{11})(?:[?&#]|$)/.exec(v.trim())?.[1] ?? v;

/* ---------------- The editor ---------------- */

export function ContentEditor({ initial }: { initial: SiteContent }) {
  const [c, setC] = useState(initial);
  const [savedJson, setSavedJson] = useState(() => JSON.stringify(initial));
  const [state, formAction, pending] = useActionState<FormState, FormData>(saveSiteContent, {});

  // After a successful save, adopt the cleaned-up version the server stored.
  const [handled, setHandled] = useState(state);
  if (state !== handled) {
    setHandled(state);
    if (state.saved) {
      setSavedJson(state.saved);
      setC(JSON.parse(state.saved));
    }
  }

  const json = JSON.stringify(c);
  const dirty = json !== savedJson;

  // Warn before closing the tab with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const p = c.profile;
  const setProfile = (patch: Partial<SiteContent["profile"]>) => setC({ ...c, profile: { ...p, ...patch } });

  return (
    <form action={formAction} className="space-y-6 pb-28">
      <input type="hidden" name="content" value={json} />
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Edit your website</h1>
        <p className="mt-1 text-sm text-muted">Make changes below, then press Save. Your site updates right away.</p>
        <nav aria-label="Jump to" className="mt-4 flex flex-wrap gap-2 text-sm">
          {["Travel", "Blog", "Experience", "Profile", "Contact", "About", "Education", "Certificates", "Skills"].map((t) => (
            <a key={t} href={`#${t.toLowerCase()}`} className="rounded-full border border-border bg-surface px-4 py-1.5 font-medium text-accent">
              {t}
            </a>
          ))}
        </nav>
      </div>

      <Card title="Profile" description="Shown at the top of your website.">
        <div className={grid2}>
          <Field label="Name" value={p.name} onChange={(v) => setProfile({ name: v })} />
          <Field label="Initials" value={p.initials} onChange={(v) => setProfile({ initials: v })} />
          <Field label="Job title" value={p.role} onChange={(v) => setProfile({ role: v })} />
          <Field label="Company" value={p.company} onChange={(v) => setProfile({ company: v })} />
          <Field label="Location" value={p.location} onChange={(v) => setProfile({ location: v })} />
          <Field label="Nationality" value={p.nationality} onChange={(v) => setProfile({ nationality: v })} />
        </div>
        <Field label="Second line on the CV" value={p.focus} onChange={(v) => setProfile({ focus: v })} />
        <Field label="Short introduction" multiline value={p.tagline} onChange={(v) => setProfile({ tagline: v })} />
        <div className="flex flex-wrap items-start gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.photo} alt="Current profile" className="h-32 w-24 rounded-lg border border-border bg-white object-cover object-top" />
          <div className="min-w-0 flex-1">
            <Uploader label="Change main photo" accept="image/*" onUploaded={([m]) => setC((old) => ({ ...old, profile: { ...old.profile, photo: m.src } }))} />
          </div>
        </div>
      </Card>

      <Card title="Travel" description="Each place can have photos and videos. Videos can be up to 100 MB; use YouTube for longer ones.">
        <ItemList
          items={c.travel}
          onChange={(travel) => setC({ ...c, travel })}
          newItem={() => ({ name: "", note: "", media: [] })}
          addLabel="Add place"
          summary={(x) => x.name && `${x.name} (${x.media.length})`}
          render={(x, set) => (
            <>
              <Field label="Place" value={x.name} placeholder="Thailand" onChange={(v) => set({ ...x, name: v })} />
              <Field label="Short note" value={x.note} onChange={(v) => set({ ...x, note: v })} />
              <Uploader label="Add photos or videos" accept="image/*,video/mp4,video/webm" multiple onUploaded={(items) => set({ ...x, media: [...x.media, ...items] })} />
              <ItemList
                items={x.media}
                onChange={(media) => set({ ...x, media })}
                newItem={() => ({ kind: "youtube" as const, src: "", caption: "" }) as Media}
                addLabel="Add YouTube video"
                summary={(m) => [m.kind, m.caption].filter(Boolean).join(" · ")}
                render={(m, setM) => (
                  <>
                    <Preview m={m} />
                    {m.kind === "youtube" && (
                      <Field label="YouTube link" value={m.src} placeholder="https://www.youtube.com/watch?v=…" onChange={(v) => setM({ ...m, src: youtubeId(v) })} />
                    )}
                    <Field label="Caption" value={m.caption} onChange={(v) => setM({ ...m, caption: v })} />
                  </>
                )}
              />
            </>
          )}
        />
      </Card>

      <Card title="Blog" description="Write a post, tick Published and press Save. Then open it to share it.">
        <ItemList
          items={c.posts}
          onChange={(posts) => setC({ ...c, posts })}
          newItem={() => ({ slug: "", title: "", date: "", excerpt: "", cover: "", body: "", published: false })}
          addLabel="Write a new post"
          addFirst
          summary={(x) => x.title && `${x.title}${x.published ? "" : " (draft)"}`}
          render={(x, set) => (
            <>
              <Field label="Title" value={x.title} onChange={(v) => set({ ...x, title: v })} />
              <Field label="Short summary (shown when shared)" multiline value={x.excerpt} onChange={(v) => set({ ...x, excerpt: v })} />
              <label className="block">
                <span className="text-xs font-medium text-muted">Date (empty = today)</span>
                <input type="date" value={x.date} onChange={(e) => set({ ...x, date: e.target.value })} className={`${inputClass} mt-1`} />
              </label>
              {x.cover && (
                <div className="flex items-center gap-3">
                  <Preview m={{ kind: "photo", src: x.cover, caption: "" }} />
                  <button type="button" className="text-xs text-red-600" onClick={() => set({ ...x, cover: "" })}>
                    Remove photo
                  </button>
                </div>
              )}
              <Uploader label="Cover photo" accept="image/*" onUploaded={([m]) => set({ ...x, cover: m.src })} />
              <label className="block">
                <span className="text-xs font-medium text-muted">Post</span>
                <textarea rows={14} value={x.body} onChange={(e) => set({ ...x, body: e.target.value })} className={`${inputClass} mt-1`} />
                <span className="mt-1 block text-xs text-muted">
                  Leave an empty line between paragraphs. ## Heading · **bold** · *italic* · - list · [link](https://example.com)
                </span>
              </label>
              <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={x.published} onChange={(e) => set({ ...x, published: e.target.checked })} />
                  Published
                </label>
                {x.slug && x.published && !dirty && (
                  <a href={`/blog/${x.slug}`} target="_blank" className="font-medium text-accent">
                    Open and share ↗
                  </a>
                )}
              </div>
            </>
          )}
        />
      </Card>

      <Card title="Contact">
        <div className={grid2}>
          <Field label="Email" value={p.email} onChange={(v) => setProfile({ email: v })} />
          <Field label="WhatsApp number" value={p.whatsapp} placeholder="+855 11 877 410" hint="Start with the country code (+855 or +94). Empty = no button." onChange={(v) => setProfile({ whatsapp: v })} />
          <Field label="LinkedIn URL" value={p.linkedin} onChange={(v) => setProfile({ linkedin: v })} />
        </div>
        <Field label="Contact heading" value={c.contact.heading} onChange={(v) => setC({ ...c, contact: { ...c.contact, heading: v } })} />
        <Field label="Contact text" multiline value={c.contact.text} onChange={(v) => setC({ ...c, contact: { ...c.contact, text: v } })} />
      </Card>

      <Card title="Key numbers" description="The boxes under your name.">
        <ItemList
          items={c.stats}
          onChange={(stats) => setC({ ...c, stats })}
          newItem={() => ({ value: "", label: "" })}
          addLabel="Add number"
          summary={(s) => [s.value, s.label].filter(Boolean).join(" · ")}
          render={(s, set) => (
            <div className={grid2}>
              <Field label="Number" value={s.value} onChange={(v) => set({ ...s, value: v })} />
              <Field label="Label" value={s.label} onChange={(v) => set({ ...s, label: v })} />
            </div>
          )}
        />
      </Card>

      <Card title="About">
        <Field label="Heading" value={c.about.heading} onChange={(v) => setC({ ...c, about: { ...c.about, heading: v } })} />
        <ItemList
          items={c.about.paragraphs}
          onChange={(paragraphs) => setC({ ...c, about: { ...c.about, paragraphs } })}
          newItem={() => ""}
          addLabel="Add paragraph"
          summary={(t) => t.slice(0, 80)}
          render={(t, set) => <Field label="Paragraph" multiline value={t} onChange={set} />}
        />
      </Card>

      <Card title="Experience" description="Newest first. Use the arrows to reorder.">
        <ItemList
          items={c.experience}
          onChange={(experience) => setC({ ...c, experience })}
          newItem={() => ({ title: "", company: "", location: "", period: "", points: [] as string[] })}
          addLabel="Add new experience"
          addFirst
          summary={(j) => [j.title, j.company].filter(Boolean).join(" · ")}
          render={(j, set) => (
            <>
              <div className={grid2}>
                <Field label="Job title" value={j.title} onChange={(v) => set({ ...j, title: v })} />
                <Field label="Company" value={j.company} onChange={(v) => set({ ...j, company: v })} />
                <Field label="Location" value={j.location} onChange={(v) => set({ ...j, location: v })} />
                <Field label="Dates" value={j.period} placeholder="Jan 2020 – Present" onChange={(v) => set({ ...j, period: v })} />
              </div>
              <Lines label="What you did" rows={6} value={j.points} onChange={(v) => set({ ...j, points: v })} />
            </>
          )}
        />
      </Card>

      <Card title="Education">
        <ItemList
          items={c.education}
          onChange={(education) => setC({ ...c, education })}
          newItem={() => ({ title: "", school: "", period: "", detail: "" })}
          addLabel="Add study"
          summary={(d) => d.title}
          render={(d, set) => (
            <>
              <Field label="Title" value={d.title} onChange={(v) => set({ ...d, title: v })} />
              <div className={grid2}>
                <Field label="School" value={d.school} onChange={(v) => set({ ...d, school: v })} />
                <Field label="Dates" value={d.period} onChange={(v) => set({ ...d, period: v })} />
              </div>
              <Field label="Details" multiline value={d.detail} onChange={(v) => set({ ...d, detail: v })} />
            </>
          )}
        />
      </Card>

      <Card title="Certificates">
        <ItemList
          items={c.certifications}
          onChange={(certifications) => setC({ ...c, certifications })}
          newItem={() => ({ title: "", detail: "" })}
          addLabel="Add certificate"
          summary={(d) => d.title}
          render={(d, set) => (
            <>
              <Field label="Title" value={d.title} onChange={(v) => set({ ...d, title: v })} />
              <Field label="Details" value={d.detail} onChange={(v) => set({ ...d, detail: v })} />
            </>
          )}
        />
      </Card>

      <Card title="Skills">
        <ItemList
          items={c.skillGroups}
          onChange={(skillGroups) => setC({ ...c, skillGroups })}
          newItem={() => ({ name: "", skills: [] as string[] })}
          addLabel="Add skill group"
          summary={(g) => g.name}
          render={(g, set) => (
            <>
              <Field label="Group name" value={g.name} onChange={(v) => set({ ...g, name: v })} />
              <Lines label="Skills" rows={6} value={g.skills} onChange={(v) => set({ ...g, skills: v })} />
            </>
          )}
        />
      </Card>

      <Card title="Languages">
        <ItemList
          items={c.languages}
          onChange={(languages) => setC({ ...c, languages })}
          newItem={() => ({ name: "", level: "" })}
          addLabel="Add language"
          summary={(l) => [l.name, l.level].filter(Boolean).join(" · ")}
          render={(l, set) => (
            <div className={grid2}>
              <Field label="Language" value={l.name} onChange={(v) => set({ ...l, name: v })} />
              <Field label="Level" value={l.level} onChange={(v) => set({ ...l, level: v })} />
            </div>
          )}
        />
      </Card>

      {/* Sticky save bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <p className="text-sm" role="status">
            {state.error ? (
              <span className="text-red-600">{state.error}</span>
            ) : dirty ? (
              <span className="text-muted">You have unsaved changes</span>
            ) : state.ok ? (
              <span className="text-emerald-600">{state.message}</span>
            ) : (
              <span className="text-muted">All changes saved</span>
            )}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={!dirty || pending}
              onClick={() => setC(JSON.parse(savedJson))}
              className="rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-40"
            >
              Undo changes
            </button>
            <button
              type="submit"
              disabled={!dirty || pending}
              className="rounded-xl bg-linear-to-br from-accent to-accent/75 shadow-lg shadow-accent/25 transition hover:-translate-y-0.5 hover:shadow-xl px-5 py-2 text-sm font-medium text-background disabled:opacity-40"
            >
              {pending ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
