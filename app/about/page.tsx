import { PageHeader } from "@/components/page-header";
import { AboutBody, RelatedPages, Section, Stats } from "@/components/sections";
import { getContent } from "@/lib/content";
import { relatedTo } from "@/lib/navigation";
import { pageMetadata } from "@/lib/site";

export async function generateMetadata() {
  const c = await getContent();
  return pageMetadata(
    c.profile,
    "/about", "About Me", `About ${c.profile.name}, ${c.profile.role} in ${c.profile.location}.`,
  );
}

export default async function AboutPage() {
  const c = await getContent();
  return (
    <>
      <PageHeader crumbs={[{ name: "About Me", href: "/about" }]} eyebrow="About me" title={c.profile.name} intro={<p>{c.profile.tagline}</p>}>
        <Stats c={c} className="rise mt-12 [animation-delay:150ms]" />
      </PageHeader>
      <Section eyebrow="My story" title={c.about.heading}>
        <AboutBody c={c} />
      </Section>
      <RelatedPages items={relatedTo("/about")} />
    </>
  );
}
