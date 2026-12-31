import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { clearAttempts, readDoc, takeAttempt, writeDoc } from "./store";

// Single-user admin login with a PIN. ADMIN_PIN is the starting PIN; a PIN chosen in
// /admin replaces it (stored only as a keyed hash). SESSION_SECRET signs everything, and
// must be long and random because the PIN is short.

const COOKIE = "admin_session";
const HOURS = 2;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET is not set (32+ characters)");
  return s;
}

const hmac = (value: string, key: string) => createHmac("sha256", key).update(value).digest("base64url");

function same(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export const isConfigured = () => /^\d{4,12}$/.test(process.env.ADMIN_PIN ?? "") && (process.env.SESSION_SECRET ?? "").length >= 32;

const hashPin = (pin: string) => hmac(`pin:${pin}`, secret());

async function currentHash() {
  const envHash = hashPin(process.env.ADMIN_PIN ?? "");
  const saved = (await readDoc("pin")) as { hash?: string; env?: string } | null;
  // A saved PIN counts only while ADMIN_PIN is unchanged, so changing ADMIN_PIN resets a forgotten PIN.
  return saved?.hash && saved.env === envHash ? saved.hash : envHash;
}

export async function checkPin(pin: string): Promise<"ok" | "wrong" | "locked"> {
  if (!isConfigured()) return "wrong";
  if (!(await takeAttempt())) return "locked";
  if (!same(hashPin(pin), await currentHash())) return "wrong";
  await clearAttempts();
  return "ok";
}

export async function changePin(pin: string) {
  await writeDoc("pin", { hash: hashPin(pin), env: hashPin(process.env.ADMIN_PIN ?? "") });
}

// The PIN's hash is part of the key, so changing the PIN logs out every other device.
const sessionKey = async () => `${secret()}:${await currentHash()}`;

export async function startSession() {
  const expires = String(Date.now() + HOURS * 3600_000);
  (await cookies()).set(COOKIE, `${expires}.${hmac(expires, await sessionKey())}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  const [expires, sig] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!expires || !sig || !isConfigured()) return false;
  await connection();
  return same(sig, hmac(expires, await sessionKey())) && Number(expires) > Date.now();
}
