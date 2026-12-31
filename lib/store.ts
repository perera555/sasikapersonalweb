import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, list, put } from "@vercel/blob";

// Where things saved in /admin live:
// - Online: a Vercel Blob store.
// - On your computer (no Blob settings): JSON files in the /content folder.

export const hasBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

type Doc = "site" | "pin";
const DIR = path.join(process.cwd(), "content");
const KEEP = 10;

/** Every save is a new file, so a cached old copy is never served. The newest one wins. */
async function versions(doc: Doc) {
  const { blobs } = await list({ prefix: `data/${doc}/` });
  return blobs.sort((a, b) => b.pathname.localeCompare(a.pathname));
}

export async function readDoc(doc: Doc): Promise<unknown> {
  if (hasBlob) {
    const [latest] = await versions(doc);
    if (!latest) return null;
    const res = await fetch(latest.url);
    if (!res.ok) throw new Error(`Could not read saved data (${res.status})`);
    return res.json();
  }
  try {
    return JSON.parse(await readFile(path.join(DIR, `${doc}.json`), "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
}

export async function writeDoc(doc: Doc, data: unknown) {
  const json = JSON.stringify(data);
  if (!hasBlob) {
    await mkdir(DIR, { recursive: true });
    await writeFile(path.join(DIR, `${doc}.json`), json);
    return;
  }
  await put(`data/${doc}/${Date.now()}.json`, json, { access: "public", addRandomSuffix: true, contentType: "application/json" });
  const old = (await versions(doc)).slice(KEEP);
  if (old.length) await del(old.map((b) => b.url));
}

export const isUpload = (url: string) => /^https:\/\/[\w-]+\.public\.blob\.vercel-storage\.com\/media\/[\w.-]+$/.test(url);

export async function deleteUploads(urls: string[]) {
  const mine = urls.filter(isUpload);
  if (hasBlob && mine.length) await del(mine);
}

/* ---------- PIN attempts ---------- */

const MAX_TRIES = 10;
const localTries = new Map<string, number>();

/**
 * Uses up one of today's PIN attempts; false when none are left. Creating a file that
 * must not exist yet is atomic, so many guesses sent at once can't share an attempt.
 */
export async function takeAttempt(): Promise<boolean> {
  const day = new Date().toISOString().slice(0, 10);
  if (!hasBlob) {
    const n = (localTries.get(day) ?? 0) + 1;
    localTries.set(day, n);
    return n <= MAX_TRIES;
  }
  const { blobs } = await list({ prefix: `attempts/${day}/` });
  for (let n = blobs.length + 1; n <= MAX_TRIES; n++) {
    try {
      await put(`attempts/${day}/${n}`, "x", { access: "public", addRandomSuffix: false, allowOverwrite: false });
      return true;
    } catch {
      // Taken by another attempt at the same moment: try the next number.
    }
  }
  return false;
}

/** After a correct PIN, forget the wrong ones. */
export async function clearAttempts() {
  localTries.clear();
  if (!hasBlob) return;
  const { blobs } = await list({ prefix: "attempts/" });
  if (blobs.length) await del(blobs.map((b) => b.url));
}
