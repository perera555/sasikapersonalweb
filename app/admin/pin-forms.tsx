"use client";

import { useActionState } from "react";
import { login, updatePin, type FormState } from "./actions";

const input =
  "mt-1.5 w-full rounded-xl border border-border bg-background px-4 py-3 text-base outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15";
const button = "rounded-xl bg-accent px-5 py-3 text-sm font-medium text-background disabled:opacity-60";

function PinInput({ label, name, autoComplete }: { label: string; name: string; autoComplete: string }) {
  return (
    <label className="block text-xs font-medium text-muted">
      {label}
      <input name={name} type="password" inputMode="numeric" pattern="[0-9]{4,12}" title="4 to 12 numbers" maxLength={12} required autoComplete={autoComplete} className={input} />
    </label>
  );
}

function Result({ state }: { state: FormState }) {
  return (
    <p role="status" className={`text-sm ${state.error ? "text-red-600" : "text-emerald-600"}`}>
      {state.error ?? state.message}
    </p>
  );
}

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(login, {});
  return (
    <form action={action} className="mx-auto mt-20 mb-32 w-full max-w-sm space-y-4 rounded-3xl border border-border bg-surface p-8 depth">
      <h1 className="font-display text-3xl font-semibold tracking-tight">Admin login</h1>
      <PinInput label="PIN" name="pin" autoComplete="current-password" />
      <Result state={state} />
      <button disabled={pending} className={`w-full ${button}`}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

export function ChangePinForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(updatePin, {});
  return (
    <details className="rounded-2xl border border-border bg-surface p-5 depth sm:p-6">
      <summary className="cursor-pointer font-semibold tracking-tight">Change PIN</summary>
      <form action={action} className="mt-5 space-y-4">
        <PinInput label="Current PIN" name="current" autoComplete="current-password" />
        <div className="grid gap-4 sm:grid-cols-2">
          <PinInput label="New PIN (4 to 12 numbers)" name="next" autoComplete="new-password" />
          <PinInput label="New PIN again" name="again" autoComplete="new-password" />
        </div>
        <Result state={state} />
        <button disabled={pending} className={button}>
          {pending ? "Changing…" : "Change PIN"}
        </button>
      </form>
    </details>
  );
}
