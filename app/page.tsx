import Image from "next/image";
import Link from "next/link";
import { AboutBody, CertificationList, ContactPanel, ExperienceTimeline, pillLink, Section, SkillsGrid, Stats } from "@/components/sections";
import { Container } from "@/components/site-chrome";
import { PostCards } from "@/components/post-cards";
import { TravelGallery } from "@/components/travel";
import { getContent, getPosts } from "@/lib/content";
import type { SiteContent } from "@/lib/default-content";
import { getSiteUrl, homeTitle, jsonLd, pageMetadata } from "@/lib/site";

export async function generateMetadata() {
  const { profile } = await getContent();
  return pageMetadata(profile, "/", homeTitle(profile), profile.tagline);
}

function personSchema(c: SiteContent) {
  const p = c.profile;
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: p.name,
    url: getSiteUrl(),
    image: new URL(p.photo, getSiteUrl()).toString(),
    jobTitle: p.role,
    worksFor: { "@type": "Organization", name: p.company },
    description: p.tagline,
    sameAs: [p.linkedin],
    knowsLanguage: c.languages.map((l) => l.name),
    knowsAbout: c.skillGroups.map((g) => g.name),
  };
}

export default async function Home() {
  const c = await getContent();
  const posts = await getPosts();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(personSchema(c))} />
      <Hero c={c} />
      <Section id="about" index="01" eyebrow="About" title={c.about.heading} action={<More href="/about">More about me</More>}>
        <AboutBody c={c} limit={2} />
      </Section>
      <Section id="skills" index="02" eyebrow="Expertise" title="What I bring" action={<More href="/skills">All skills</More>}>
        <SkillsGrid groups={c.skillGroups.slice(0, 4)} />
      </Section>
      <Section id="experience" index="03" eyebrow="Experience" title="Where I've worked" action={<More href="/experience">Full career</More>}>
        <ExperienceTimeline jobs={c.experience.slice(0, 3).map((j) => ({ ...j, points: j.points.slice(0, 4) }))} />
      </Section>
      <Section id="certificates" index="04" eyebrow="Qualifications" title="Certificates" action={<More href="/education">Education</More>}>
        <CertificationList items={c.certifications} />
      </Section>
      <Section id="travel" index="05" eyebrow="Travel" title="Places I've been" action={<More href="/travel">All photos & videos</More>}>
        <TravelGallery places={c.travel.slice(0, 2)} limit={3} />
      </Section>
      {posts.length > 0 && (
        <Section id="blog" index="06" eyebrow="Blog" title="Latest posts" action={<More href="/blog">All posts</More>}>
          <PostCards posts={posts.slice(0, 3)} />
        </Section>
      )}
      <section id="contact" className="py-16 sm:py-24">
        <Container>
          <ContactPanel c={c} />
        </Container>
      </section>
    </>
  );
}

function More({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={pillLink}>
      {children} →
    </Link>
  );
}

function Hero({ c }: { c: SiteContent }) {
  const p = c.profile;
  const secondary =
    "rounded-full border border-border bg-surface/80 px-5 py-3 text-sm font-medium backdrop-blur transition hover:-translate-y-0.5 hover:border-foreground/30 hover:shadow-md";
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="glow -top-40 -left-32 size-[32rem]" />
      <div aria-hidden className="glow top-20 -right-40 size-[28rem] opacity-50" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-50 [background-image:linear-gradient(var(--border)_1px,transparent_1px),linear-gradient(90deg,var(--border)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]"
      />
      <Container className="relative pt-12 pb-20 sm:pt-20 sm:pb-24">
        <div className="grid items-center gap-14 md:grid-cols-[1.35fr_1fr]">
          <div className="rise">
            <p className="inline-flex rounded-full border border-border bg-surface/80 px-3 py-1 text-xs text-muted shadow-sm">{p.location}</p>
            <h1 className="mt-6 font-display text-5xl leading-[1.02] font-semibold tracking-tight text-balance sm:text-7xl">{p.name}</h1>
            <p className="mt-5 text-lg font-medium text-accent sm:text-xl">{p.role}</p>
            <p className="mt-1 text-sm text-muted">{p.company}</p>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{p.tagline}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/experience"
                className="rounded-full bg-accent px-6 py-3 text-sm font-medium text-background shadow-lg shadow-accent/25 transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                View my experience →
              </Link>
              <Link href="/contact" className={secondary}>
                Contact me
              </Link>
              <Link href="/cv" className={secondary}>
                My CV
              </Link>
              <a href={p.linkedin} target="_blank" rel="noopener noreferrer me" className={secondary}>
                LinkedIn ↗
              </a>
            </div>
          </div>
          <Portrait p={p} />
        </div>
        <Stats c={c} className="rise mt-20 [animation-delay:150ms]" />
      </Container>
    </section>
  );
}

function Portrait({ p }: { p: SiteContent["profile"] }) {
  const faces = ["Stock", "FIFO", "Lean", "Quality", "Supply", "Safety"];
  return (
    <div className="rise relative mx-auto w-full max-w-xs [animation-delay:100ms]">
      <div aria-hidden className="absolute inset-0 translate-x-4 translate-y-4 rounded-3xl border border-accent/30 bg-accent-soft" />
      <Image
        src={p.photo}
        alt={`Portrait of ${p.name}`}
        width={995}
        height={1280}
        sizes="(min-width: 768px) 320px, 80vw"
        preload
        className="relative aspect-[4/5] w-full rounded-3xl border border-border bg-white object-cover object-top depth"
      />
      <div aria-hidden className="scene absolute -bottom-12 -left-8 max-sm:-left-2">
        <div className="cube">
          {faces.map((w) => (
            <div key={w} className="cube-face">
              <span className="font-display text-base font-semibold text-accent">{w}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
