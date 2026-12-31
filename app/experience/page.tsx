import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { ExperienceTimeline, pillLink, RelatedPages, Section } from "@/components/sections";
import { getContent } from "@/lib/content";
import { relatedTo } from "@/lib/navigation";
import { pageMetadata } from "@/lib/site";

export async function generateMetadata() {
  const c = await getContent();
  return pageMetadata(
    c.profile,
    "/experience",
    "Career Experience",
    `Career history of ${c.profile.name}: warehouse, inventory, stock control and front office roles in Cambodia and Sri Lanka.`,
  );
}

export default async function ExperiencePage() {
  const c = await getContent();
  return (
    <>
      <PageHeader
        crumbs={[{ name: "Career Experience", href: "/experience" }]}
        eyebrow="Career experience"
        title="Where I've worked"
        intro={<p>From data entry and hospitality in Sri Lanka to running a packaging warehouse in Cambodia.</p>}
      />
      <Section
        eyebrow={`${c.experience.length} roles`}
        title="Career timeline"
        action={
          <Link href="/cv" className={pillLink}>
            View my CV →
          </Link>
        }
      >
        <ExperienceTimeline jobs={c.experience} />
      </Section>
      <RelatedPages items={relatedTo("/experience")} />
    </>
  );
}
