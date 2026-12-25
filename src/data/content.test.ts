import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { blogs } from "./blogs";
import { tools } from "./tools";
import { seoConfigs } from "@/lib/seo-config";
import { formatBlogDate } from "@/lib/blog-date";
import { articlesForArticle, articlesForTool, toolsForArticle } from "./related";

const sitemap = readFileSync("public/sitemap.xml", "utf-8");

describe("published content", () => {
  it.each(blogs.map((b) => [b.slug, b] as const))("%s is consistent", (_slug, blog) => {
    // The page renders the title itself, so an H1 in the body is a duplicate.
    expect(blog.content.trimStart().startsWith("# ")).toBe(false);
    // The project began in August 2025; anything earlier is a made-up date.
    expect(blog.date >= "2025-08-05").toBe(true);
    if (blog.updated) expect(blog.updated >= blog.date).toBe(true);
    expect(sitemap).toContain(`/blog/${blog.slug}</loc>`);
  });

  it("only links to tools and articles that exist", () => {
    const known = new Set([...tools.map((t) => t.route), ...blogs.map((b) => `/blog/${b.slug}`)]);
    for (const blog of blogs) {
      for (const [, href] of blog.content.matchAll(/\]\((\/(?:tools|blog)\/[^)]+)\)/g)) {
        expect(known, `${blog.slug} links to ${href}`).toContain(href);
      }
    }
  });

  it("links every article to related articles, and from at least two others", () => {
    for (const { slug } of blogs) {
      const related = articlesForArticle(slug).map((b) => b.slug);
      expect(new Set(related).size, slug).toBe(3);
      expect(related).not.toContain(slug);
      const inbound = blogs.filter((b) => articlesForArticle(b.slug).some((r) => r.slug === slug));
      expect(inbound.length, `links to ${slug}`).toBeGreaterThanOrEqual(2);
      expect(toolsForArticle(slug).length, `tools for ${slug}`).toBeGreaterThan(0);
    }
  });

  it("links every tool to an article, except where none fits", () => {
    const without = tools.filter((t) => articlesForTool(t.id).length === 0).map((t) => t.id);
    expect(without).toEqual(["age-calculator"]);
  });

  it("lists no removed article in the sitemap", () => {
    const listed = [...sitemap.matchAll(/\/blog\/([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(listed.sort()).toEqual(blogs.map((b) => b.slug).sort());
  });

  it("does not point structured data at the non-existent /tools page", () => {
    expect(JSON.stringify(seoConfigs)).not.toContain('toolzaply.com/tools"');
  });

  it("formats dates without shifting a day west of Greenwich", () => {
    expect(formatBlogDate("2026-01-16")).toBe("January 16, 2026");
  });
});
