import { Breadcrumbs } from "@/components/page-header";
import { ContactPanel, RelatedPages } from "@/components/sections";
import { Container } from "@/components/site-chrome";
import { getContent } from "@/lib/content";
import { relatedTo } from "@/lib/navigation";
import { pageMetadata } from "@/lib/site";

export async function generateMetadata() {
  const c = await getContent();
  return pageMetadata(
    c.profile,
    "/contact", "Contact", `Get in touch with ${c.profile.name}, ${c.profile.role}.`,
  );
}

export default async function ContactPage() {
  const c = await getContent();
  return (
    <div className="relative overflow-hidden">
      <div aria-hidden className="glow -top-48 left-1/3 size-[30rem] opacity-50" />
      <Container className="relative pt-10 pb-20">
        <Breadcrumbs items={[{ name: "Contact", href: "/contact" }]} />
        <div className="rise mt-10">
          <ContactPanel c={c} headingLevel={1} />
        </div>
      </Container>
      <RelatedPages items={relatedTo("/contact")} />
    </div>
  );
}
