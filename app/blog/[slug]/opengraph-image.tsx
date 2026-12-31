import { ImageResponse } from "next/og";
import { OgCard, ogSize } from "@/components/og-card";
import { formatDate } from "@/components/post-cards";
import { getContent, getPosts } from "@/lib/content";

// The picture shown when a post without a cover photo is shared.
export const alt = "Blog post";
export const size = ogSize;
export const contentType = "image/png";

export default async function PostImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { profile } = await getContent();
  const post = (await getPosts()).find((p) => p.slug === slug);
  return new ImageResponse(
    <OgCard kicker={`${profile.name} · Blog`} title={post?.title ?? "Blog"} subtitle={post?.excerpt.slice(0, 160)} initials={profile.initials} footer={post ? formatDate(post.date) : ""} />,
    size,
  );
}
