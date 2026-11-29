import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/content/blog";
import { SITE } from "@/lib/site";

const STATIC_PATHS = [
  "",
  "/cars",
  "/accessories",
  "/services",
  "/about",
  "/blog",
  "/privacy",
  "/terms",
  "/data-deletion",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...STATIC_PATHS.map((path) => ({ url: `${SITE.url}${path}` })),
    ...BLOG_POSTS.map((post) => ({
      url: `${SITE.url}/blog/${post.slug}`,
      lastModified: post.date,
    })),
  ];
}
