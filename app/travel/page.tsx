import { PageHeader } from "@/components/page-header";
import { RelatedPages, Section } from "@/components/sections";
import { TravelGallery } from "@/components/travel";
import { content as c } from "@/lib/content";
import { relatedTo } from "@/lib/navigation";
import { pageMetadata } from "@/lib/site";
import { places } from "@/lib/travel";

export const metadata = pageMetadata("/travel", "Travel", `Travel photos and videos by ${c.profile.name}.`);

export default function TravelPage() {
  return (
    <>
      <PageHeader
        crumbs={[{ name: "Travel", href: "/travel" }]}
        eyebrow="Travel"
        title="Places I've been"
        intro={<p>Photos and videos from my travels.</p>}
      />
      <Section eyebrow="Gallery" title="Photos & videos">
        <TravelGallery places={places} />
      </Section>
      <RelatedPages items={relatedTo("/travel")} />
    </>
  );
}
