import { PageHeader } from "@/components/page-header";
import { RelatedPages, Section, SkillsGrid } from "@/components/sections";
import { getContent } from "@/lib/content";
import { relatedTo } from "@/lib/navigation";
import { pageMetadata } from "@/lib/site";

export async function generateMetadata() {
  const c = await getContent();
  return pageMetadata(
    c.profile,
    "/skills",
    "Skills & Expertise",
    `Skills of ${c.profile.name}: ${c.skillGroups.map((g) => g.name).join(", ")}.`,
  );
}

export default async function SkillsPage() {
  const c = await getContent();
  return (
    <>
      <PageHeader
        crumbs={[{ name: "Skills & Expertise", href: "/skills" }]}
        eyebrow="Skills & expertise"
        title="What I bring"
        intro={<p>Practical skills across the warehouse, the production line and the supply chain that connects them.</p>}
      />
      <Section eyebrow={`${c.skillGroups.length} areas`} title="Areas of expertise">
        <SkillsGrid groups={c.skillGroups} />
      </Section>
      <Section eyebrow={`${c.languages.length} languages`} title="Languages" className="pt-0 sm:pt-0">
        <ul className="flex flex-wrap gap-3">
          {c.languages.map((l) => (
            <li key={l.name} className="rounded-2xl border border-border bg-surface px-5 py-3 text-sm depth">
              <span className="font-medium">{l.name}</span> <span className="text-muted">· {l.level}</span>
            </li>
          ))}
        </ul>
      </Section>
      <RelatedPages items={relatedTo("/skills")} />
    </>
  );
}
