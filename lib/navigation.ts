// One list of the website's pages, used by the menu, footer, home page and sitemap.
export type PageLink = { href: string; label: string; short: string; text: string };

export const pages: PageLink[] = [
  { href: "/about", label: "About Me", short: "About", text: "Who I am, where I'm based and the languages I speak." },
  { href: "/experience", label: "Career Experience", short: "Experience", text: "Warehouse, inventory, retail and hospitality roles." },
  { href: "/skills", label: "Skills & Expertise", short: "Skills", text: "Inventory, supply chain, quality and production skills." },
  { href: "/education", label: "Education & Certificates", short: "Education", text: "Procurement studies, Lean Six Sigma and more." },
  { href: "/travel", label: "Travel", short: "Travel", text: "Photos and videos from places I've been." },
  { href: "/blog", label: "Blog", short: "Blog", text: "Stories and lessons from work and travel." },
  { href: "/cv", label: "CV", short: "CV", text: "My full CV, ready to print or save as a PDF." },
];

export const contactPage: PageLink = { href: "/contact", label: "Contact", short: "Contact", text: "Send me an email or connect on LinkedIn." };

export const allPages = [...pages, contactPage];

/** The next few pages after this one, for the bottom of a page. */
export function relatedTo(href: string, count = 3) {
  const i = allPages.findIndex((p) => p.href === href);
  return [...allPages.slice(i + 1), ...allPages.slice(0, i)].slice(0, count);
}
