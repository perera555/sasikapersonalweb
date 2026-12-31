import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/page-header";
import { formatDate } from "@/components/post-cards";
import { ShareButtons } from "@/components/share-buttons";
import { Container } from "@/components/site-chrome";
import { getContent, getPosts } from "@/lib/content";
import { Markdown, readingTime } from "@/lib/markdown";
import { getSiteUrl, jsonLd, pageMetadata } from "@/lib/site";

type Props = PageProps<"/blog/[slug]">;

const findPost = async (slug: string) => (await getPosts()).find((p) => p.slug === slug);

export async function generateStaticParams() {
  const posts = await getPosts();
  // Next.js needs at least one entry, even when there are no posts yet.
  return posts.length ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await findPost((await params).slug);
  if (!post) return { title: "Post not found", robots: { index: false } };
  const { profile } = await getContent();
  const path = `/blog/${post.slug}`;
  return pageMetadata(profile, path, post.title, post.excerpt || `A post by ${profile.name}.`, post.cover || `${path}/opengraph-image`);
}

export default function PostPage({ params }: Props) {
  return (
    <Suspense fallback={<Container className="py-24 text-center text-muted">Loading…</Container>}>
      <Article params={params} />
    </Suspense>
  );
}

async function Article({ params }: Pick<Props, "params">) {
  const post = await findPost((await params).slug);
  if (!post) notFound();
  const { profile } = await getContent();
  const path = `/blog/${post.slug}`;
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    url: `${getSiteUrl()}${path}`,
    datePublished: post.date,
    image: post.cover || `${getSiteUrl()}${path}/opengraph-image`,
    author: { "@type": "Person", name: profile.name, url: getSiteUrl() },
  };
  return (
    <Container className="max-w-3xl py-14 sm:py-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schema)} />
      <Breadcrumbs
        items={[
          { name: "Blog", href: "/blog" },
          { name: post.title, href: path },
        ]}
      />
      <article className="mt-8">
        <h1 className="font-display text-4xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">{post.title}</h1>
        {post.excerpt && <p className="mt-4 text-lg text-muted">{post.excerpt}</p>}
        <p className="mt-6 text-sm text-muted">
          {profile.name} · {formatDate(post.date)} · {readingTime(post.body)} min read
        </p>
        {post.cover && (
          <div className="relative mt-8 aspect-video overflow-hidden rounded-2xl border border-border">
            <Image src={post.cover} alt="" fill preload sizes="(min-width: 768px) 720px, 100vw" className="object-cover" />
          </div>
        )}
        <div className="prose mt-10">
          <Markdown source={post.body} />
        </div>
      </article>
      <div className="mt-14 border-t border-border pt-6">
        <ShareButtons title={post.title} />
      </div>
    </Container>
  );
}
