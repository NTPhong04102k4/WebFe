import type { Metadata } from "next";
import Link from "next/link";
import { BLOG_POSTS, formatPostDate } from "@/content/blog";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Blog",
  description: "Kinh nghiệm mua xe, bảo dưỡng và bảo hiểm ô tô.",
  alternates: { canonical: `${SITE.url}/blog` },
};

export default function BlogPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Blog</h1>
      <ul className="mt-8 space-y-4">
        {BLOG_POSTS.map((post) => (
          <li key={post.slug}>
            <Link
              href={`/blog/${post.slug}`}
              className="block rounded-xl border border-slate-200 p-5 transition-colors hover:border-blue-500 dark:border-slate-700"
            >
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {post.title}
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {formatPostDate(post.date)}
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{post.excerpt}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
