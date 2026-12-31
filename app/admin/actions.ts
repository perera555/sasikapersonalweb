"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { changePin, checkPin, endSession, isAdmin, isConfigured, startSession } from "@/lib/auth";
import { CONTENT_TAG, getContent, sanitizeContent } from "@/lib/content";
import type { SiteContent } from "@/lib/default-content";
import { deleteUploads, writeDoc } from "@/lib/store";

export type FormState = { ok?: boolean; error?: string; message?: string; saved?: string };

const LOCKED = "Too many wrong tries. Login is blocked until tomorrow.";

export async function login(_prev: FormState, form: FormData): Promise<FormState> {
  if (!isConfigured()) return { error: "The admin PIN isn't set up yet (ADMIN_PIN and SESSION_SECRET)." };
  const result = await checkPin(String(form.get("pin") ?? ""));
  if (result !== "ok") return { error: result === "locked" ? LOCKED : "Wrong PIN." };
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin");
}

export async function updatePin(_prev: FormState, form: FormData): Promise<FormState> {
  if (!(await isAdmin())) return { error: "Please sign in again." };
  const next = String(form.get("next") ?? "");
  if (!/^\d{4,12}$/.test(next)) return { error: "The new PIN must be 4 to 12 numbers." };
  if (next !== String(form.get("again") ?? "")) return { error: "The two new PINs don't match." };
  const result = await checkPin(String(form.get("current") ?? ""));
  if (result !== "ok") return { error: result === "locked" ? LOCKED : "The current PIN is wrong." };
  await changePin(next);
  await startSession(); // stay signed in here; other devices are signed out
  return { ok: true, message: "PIN changed." };
}

const uploadsIn = (c: SiteContent) => [c.profile.photo, ...c.travel.flatMap((p) => p.media.map((m) => m.src)), ...c.posts.map((p) => p.cover)];

export async function saveSiteContent(_prev: FormState, form: FormData): Promise<FormState> {
  if (!(await isAdmin())) return { error: "You were signed out. Copy your changes, then sign in again." };
  let content: SiteContent;
  try {
    content = sanitizeContent(JSON.parse(String(form.get("content") ?? "")));
  } catch {
    return { error: "Could not read the form." };
  }
  if (!content.profile.name) return { error: "The name can't be empty." };

  const before = await getContent();
  try {
    await writeDoc("site", content);
  } catch {
    return { error: "Saving failed. Please try again." };
  }
  updateTag(CONTENT_TAG);
  // Remove photos and videos that are no longer used.
  const kept = new Set(uploadsIn(content));
  await deleteUploads(uploadsIn(before).filter((u) => !kept.has(u))).catch(() => {});
  return { ok: true, message: "Saved. Your website is updated.", saved: JSON.stringify(content) };
}
