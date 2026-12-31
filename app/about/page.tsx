import { PageHeader } from "@/components/page-header";
import { AboutBody, RelatedPages, Section, Stats } from "@/components/sections";
import { content as c } from "@/lib/content";
import { relatedTo } from "@/lib/navigation";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("/about", "About Me", `About ${c.profile.name}, ${c.profile.role} in ${c.profile.location}.`);

export default function AboutPage() {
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
