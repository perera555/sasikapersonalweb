"use client";

const field =
  "mt-1.5 w-full rounded-xl border border-background/20 bg-background/10 px-4 py-3 text-base outline-none placeholder:text-background/50 focus:border-background/60";

/** There is no server inbox: this opens the visitor's own email app with the message filled in. */
export function ContactForm({ email }: { email: string }) {
  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name")).trim();
    const subject = encodeURIComponent(`Website message from ${name}`);
    const body = encodeURIComponent(`${String(data.get("message")).trim()}\n\n${name}`);
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 text-sm">
      <label className="block">
        Your name
        <input name="name" required maxLength={100} autoComplete="name" className={field} />
      </label>
      <label className="block">
        Message
        <textarea name="message" required rows={5} maxLength={1500} className={field} />
      </label>
      <button
        type="submit"
        className="rounded-full bg-background px-6 py-3 font-medium text-foreground transition hover:-translate-y-0.5"
      >
        Write email →
      </button>
      <p className="text-xs opacity-70">This opens your email app with the message ready to send.</p>
    </form>
  );
}
