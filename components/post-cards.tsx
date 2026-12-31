import Image from "next/image";
import Link from "next/link";
import type { Post } from "@/lib/default-content";

export const formatDate = (d: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));

export function PostCards({ posts }: { posts: Post[] }) {
  return (
    <ul className="grid gap-5 md:grid-cols-3">
      {posts.map((p) => (
        <li key={p.slug}>
          <Link href={`/blog/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface depth transition hover:-translate-y-0.5">
            {p.cover && (
              <span className="relative block aspect-video">
                <Image src={p.cover} alt="" fill sizes="(min-width: 768px) 320px, 100vw" className="object-cover" />
              </span>
            )}
            <span className="block p-5">
              <span className="block font-mono text-xs text-muted">{formatDate(p.date)}</span>
              <span className="mt-2 block font-display text-lg leading-snug font-semibold tracking-tight group-hover:text-accent">{p.title}</span>
              {p.excerpt && <span className="mt-2 line-clamp-3 block text-sm text-muted">{p.excerpt}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
