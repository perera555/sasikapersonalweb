import { PageHeader } from "@/components/page-header";
import { CertificationList, EducationCards, RelatedPages, Section } from "@/components/sections";
import { getContent } from "@/lib/content";
import { relatedTo } from "@/lib/navigation";
import { pageMetadata } from "@/lib/site";

export async function generateMetadata() {
  const c = await getContent();
  return pageMetadata(
    c.profile,
    "/education",
    "Education & Certificates",
    `Education and certificates of ${c.profile.name}: procurement and supply chain studies, Lean Six Sigma Green Belt and forklift operation.`,
  );
}

export default async function EducationPage() {
  const c = await getContent();
  return (
    <>
      <PageHeader
        crumbs={[{ name: "Education & Certificates", href: "/education" }]}
        eyebrow="Education & certificates"
        title="Always learning"
        intro={<p>Currently studying procurement and supply chain management alongside full-time warehouse work.</p>}
      />
      <Section eyebrow="Education" title="Studies">
        <EducationCards items={c.education} />
      </Section>
      <Section eyebrow="Professional development" title="Certificates" className="pt-0 sm:pt-0">
        <CertificationList items={c.certifications} />
      </Section>
      <RelatedPages items={relatedTo("/education")} />
    </>
  );
}
