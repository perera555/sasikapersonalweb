import { PageHeader } from "@/components/page-header";
import { RelatedPages, Section } from "@/components/sections";
import { TravelGallery } from "@/components/travel";
import { getContent } from "@/lib/content";
import { relatedTo } from "@/lib/navigation";
import { pageMetadata } from "@/lib/site";

export async function generateMetadata() {
  const c = await getContent();
  return pageMetadata(
    c.profile,
    "/travel", "Travel", `Travel photos and videos by ${c.profile.name}.`,
  );
}

export default async function TravelPage() {
  const c = await getContent();
  return (
    <>
      <PageHeader
        crumbs={[{ name: "Travel", href: "/travel" }]}
        eyebrow="Travel"
        title="Places I've been"
        intro={<p>Photos and videos from my travels.</p>}
      />
      <Section eyebrow="Gallery" title="Photos & videos">
        <TravelGallery places={c.travel} />
      </Section>
      <RelatedPages items={relatedTo("/travel")} />
    </>
  );
}
