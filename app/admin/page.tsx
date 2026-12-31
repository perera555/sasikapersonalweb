import type { Metadata } from "next";
import { Suspense } from "react";
import { isAdmin } from "@/lib/auth";
import { getContent } from "@/lib/content";
import { logout } from "./actions";
import { ContentEditor } from "./content-editor";
import { ChangePinForm, LoginForm } from "./pin-forms";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <Suspense fallback={<p className="py-32 text-center text-muted">Loading…</p>}>
        <Admin />
      </Suspense>
    </div>
  );
}

async function Admin() {
  if (!(await isAdmin())) return <LoginForm />;
  return (
    <div className="space-y-6">
      <form action={logout} className="flex justify-end">
        <button className="rounded-lg border border-border bg-surface px-4 py-2 text-sm">Sign out</button>
      </form>
      <ChangePinForm />
      <ContentEditor initial={await getContent()} />
    </div>
  );
}
