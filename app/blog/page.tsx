import { PageHeader } from "@/components/page-header";
import { PostCards } from "@/components/post-cards";
import { RelatedPages } from "@/components/sections";
import { Container } from "@/components/site-chrome";
import { getContent, getPosts } from "@/lib/content";
import { relatedTo } from "@/lib/navigation";
import { pageMetadata } from "@/lib/site";

export async function generateMetadata() {
  const { profile } = await getContent();
  return pageMetadata(profile, "/blog", "Blog", `Blog posts by ${profile.name}.`);
}

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <PageHeader crumbs={[{ name: "Blog", href: "/blog" }]} eyebrow="Blog" title="Stories & lessons" intro={<p>Notes from work, study and travel.</p>} />
      <Container className="py-16 sm:py-20">
        {posts.length > 0 ? <PostCards posts={posts} /> : <p className="text-muted">The first post is coming soon.</p>}
      </Container>
      <RelatedPages items={relatedTo("/blog")} />
    </>
  );
}
