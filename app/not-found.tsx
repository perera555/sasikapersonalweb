import type { Metadata } from "next";
import Link from "next/link";
import { RelatedPages } from "@/components/sections";
import { Container } from "@/components/site-chrome";
import { allPages } from "@/lib/navigation";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <Container className="py-20 sm:py-28">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Error 404</p>
        <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight sm:text-7xl">Page not found</h1>
        <p className="mt-5 text-lg text-muted">This page doesn&apos;t exist or has moved.</p>
        <Link href="/" className="mt-8 inline-block rounded-full bg-accent px-6 py-3 text-sm font-medium text-background">
          Back to home
        </Link>
      </Container>
      <RelatedPages items={allPages} />
    </>
  );
}
