import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { DesktopNav, MobileMenu, NavLinks } from "@/components/main-nav";
import { getContent } from "@/lib/content";
import { allPages } from "@/lib/navigation";

export function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-5xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

function Avatar({ photo, className }: { photo: string; className: string }) {
  return (
    <span className={`shrink-0 overflow-hidden rounded-lg bg-white shadow-md ${className}`}>
      <Image src={photo} alt="" width={80} height={80} className="size-full object-cover object-top" />
    </span>
  );
}

export async function SiteHeader() {
  const p = (await getContent()).profile;
  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/75 backdrop-blur-xl print:hidden">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-foreground focus:px-3 focus:py-2 focus:text-sm focus:text-background"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" className="group flex min-w-0 items-center gap-2.5 font-semibold tracking-tight" aria-label={`${p.name}, home`}>
          <Avatar photo={p.photo} className="size-9 transition-transform group-hover:-rotate-6" />
          <span className="leading-tight">
            <span className="block whitespace-nowrap">{p.name}</span>
            <span className="hidden text-[11px] font-normal whitespace-nowrap text-muted sm:block">{p.role}</span>
          </span>
        </Link>
        <Suspense fallback={<NavLinks pathname="" />}>
          <DesktopNav />
        </Suspense>
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            prefetch={false}
            className="hidden shrink-0 rounded-full border border-border bg-surface px-4 py-2 text-sm font-medium transition hover:-translate-y-0.5 lg:inline-block"
          >
            Admin
          </Link>
          <Link
            href="/contact"
            className="hidden shrink-0 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background shadow-sm transition hover:-translate-y-0.5 hover:shadow-md lg:inline-block"
          >
            Get in touch
          </Link>
          <Suspense>
            <MobileMenu />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

export async function SiteFooter() {
  const p = (await getContent()).profile;
  return (
    <footer className="relative mt-auto overflow-hidden border-t border-border bg-surface/60 print:hidden">
      <Container className="relative grid gap-10 py-14 sm:grid-cols-[1.5fr_1fr]">
        <div>
          <Link href="/" className="flex items-center gap-3 font-semibold tracking-tight">
            <Avatar photo={p.photo} className="size-10" />
            <span>
              <span className="block font-display text-lg">{p.name}</span>
              <span className="block text-xs font-normal text-muted">{p.role}</span>
            </span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">{p.tagline}</p>
          <a
            href={p.linkedin}
            target="_blank"
            rel="noopener noreferrer me"
            className="mt-5 inline-block rounded-full border border-border bg-surface px-3 py-1 text-sm text-muted transition hover:text-accent"
          >
            LinkedIn ↗
          </a>
        </div>
        <nav aria-label="Footer">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">Pages</h2>
          <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
            {allPages.map((x) => (
              <li key={x.href}>
                <Link href={x.href} className="text-muted transition-colors hover:text-foreground">
                  {x.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
      <Container className="flex flex-col gap-2 border-t border-border py-6 text-xs text-muted sm:flex-row sm:justify-between">
        <p>© {p.name}</p>
        <p className="flex gap-5">
          <span>{p.location}</span>
          <Link href="/admin" prefetch={false} className="font-medium hover:text-accent">
            Admin
          </Link>
        </p>
      </Container>
    </footer>
  );
}
