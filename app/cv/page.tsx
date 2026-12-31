import Image from "next/image";
import { Breadcrumbs } from "@/components/page-header";
import { Container } from "@/components/site-chrome";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/site";
import { PrintButton } from "./print-button";

export async function generateMetadata() {
  const c = await getContent();
  return pageMetadata(
    c.profile,
    "/cv", "Curriculum Vitae (CV)", `Curriculum vitae of ${c.profile.name}, ${c.profile.role}: experience, education, certificates and skills.`,
  );
}

function H({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mt-10 break-after-avoid border-b border-border pb-2 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-accent print:mt-6">
      {children}
    </h3>
  );
}

function Row({ title, sub, when }: { title: string; sub: string; when?: string }) {
  return (
    <div className="break-after-avoid">
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between sm:gap-4 print:flex-row print:justify-between">
        <h4 className="font-semibold">{title}</h4>
        {when && <p className="shrink-0 font-mono text-xs text-muted">{when}</p>}
      </div>
      <p className="text-sm text-muted">{sub}</p>
    </div>
  );
}

export default async function CvPage() {
  const c = await getContent();
  const p = c.profile;
  return (
    <Container className="max-w-4xl pt-10 pb-16 print:max-w-none print:p-0">
      <Breadcrumbs items={[{ name: "CV", href: "/cv" }]} />
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">My CV</h1>
        <PrintButton className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-background shadow-lg shadow-accent/25 transition hover:-translate-y-0.5" />
      </div>

      <article className="mt-8 rounded-3xl border border-border bg-surface p-6 depth sm:p-12 print:mt-0 print:rounded-none print:border-0 print:p-0 print:shadow-none">
        <header className="flex items-start justify-between gap-6">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{p.name}</h2>
            <p className="mt-1 text-lg font-medium text-accent">{p.role}</p>
            <p className="text-sm text-muted">{p.focus}</p>
            <ul className="mt-4 space-y-0.5 text-sm text-muted">
              <li>
                {p.location} · {p.nationality}
              </li>
              <li>
                <a href={`mailto:${p.email}`} className="break-all hover:text-accent">
                  {p.email}
                </a>
              </li>
              <li>
                <a href={p.linkedin} target="_blank" rel="noopener noreferrer" className="break-all hover:text-accent">
                  {p.linkedin.replace("https://www.", "")}
                </a>
              </li>
            </ul>
          </div>
          <Image
            src={p.photo}
            alt={`Portrait of ${p.name}`}
            width={224}
            height={280}
            loading="eager"
            className="aspect-[4/5] w-20 shrink-0 rounded-xl border border-border bg-white object-cover object-top sm:w-28"
          />
        </header>

        <p className="mt-6 leading-relaxed">{p.tagline}</p>

        <H>Experience</H>
        <ol className="mt-4 space-y-6">
          {c.experience.map((j) => (
            <li key={j.title}>
              <Row title={j.title} sub={`${j.company} · ${j.location}`} when={j.period} />
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-muted">
                {j.points.map((pt) => (
                  <li key={pt} className="break-inside-avoid">
                    {pt}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <H>Education</H>
        <ul className="mt-4 space-y-4">
          {c.education.map((d) => (
            <li key={d.title} className="break-inside-avoid">
              <Row title={d.title} sub={d.school} when={d.period} />
              <p className="mt-1 text-sm text-muted">{d.detail}</p>
            </li>
          ))}
        </ul>

        <H>Certificates</H>
        <ul className="mt-4 space-y-2 text-sm">
          {c.certifications.map((x) => (
            <li key={x.title} className="break-inside-avoid">
              <span className="font-semibold">{x.title}</span> <span className="text-muted">· {x.detail}</span>
            </li>
          ))}
        </ul>

        <H>Skills</H>
        <dl className="mt-4 space-y-2 text-sm">
          {c.skillGroups.map((g) => (
            <div key={g.name} className="grid break-inside-avoid gap-1 sm:grid-cols-[11rem_1fr] print:grid-cols-[11rem_1fr]">
              <dt className="font-semibold">{g.name}</dt>
              <dd className="text-muted">{g.skills.join(" · ")}</dd>
            </div>
          ))}
        </dl>

        <H>Languages</H>
        <p className="mt-4 text-sm">{c.languages.map((l) => `${l.name} (${l.level})`).join(" · ")}</p>
      </article>
    </Container>
  );
}
