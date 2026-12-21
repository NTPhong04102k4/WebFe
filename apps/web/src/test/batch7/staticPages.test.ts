import { describe, expect, it } from "vitest";
import { BLOG_POSTS, findBlogPost, formatPostDate } from "../../content/blog";

describe("Blog & static content helpers (Batch 7)", () => {
  it("finds blog posts by slug and returns undefined for unknown slugs", () => {
    expect(BLOG_POSTS.length).toBeGreaterThanOrEqual(3);
    const first = BLOG_POSTS[0];
    expect(findBlogPost(first.slug)?.title).toBe(first.title);
    expect(findBlogPost("khong-ton-tai")).toBeUndefined();
  });

  it("formats ISO dates to dd/mm/yyyy", () => {
    expect(formatPostDate("2026-11-29")).toBe("29/11/2026");
  });
});
