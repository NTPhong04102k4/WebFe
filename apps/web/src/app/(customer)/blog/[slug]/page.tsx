import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { ContentPage } from "@/components/content/ContentPage";
import { BLOG_POSTS, findBlogPost, formatPostDate } from "@/content/blog";
import { SITE } from "@/lib/site";

type Props = { params: { slug: string } };

export const dynamicParams = false;

export function generateStaticParams() {
  return BLOG_POSTS.map((post) => ({ slug: post.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const post = findBlogPost(params.slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `${SITE.url}/blog/${post.slug}` },
  };
}

export default function BlogPostPage({ params }: Props) {
  const post = findBlogPost(params.slug);
  if (!post) notFound();

  return (
    <ContentPage
      title={post.title}
      meta={formatPostDate(post.date)}
      intro={post.excerpt}
      sections={post.sections}
    >
      <p className="mt-8">
        <Link href="/blog" className="inline-flex items-center gap-1.5 text-blue-600 hover:underline">
          <ArrowLeft className="h-4 w-4" />
          Xem các bài khác
        </Link>
      </p>
    </ContentPage>
  );
}
