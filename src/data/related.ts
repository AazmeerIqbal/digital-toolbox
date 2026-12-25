import { blogs, type Blog } from "./blogs";
import { tools, type Tool } from "./tools";

/**
 * Hand-picked links between tools and articles, used by both the React pages
 * and the prerendered HTML so crawlers and visitors see the same links.
 * Most relevant first. A tool with no fitting article stays empty.
 */
const toolArticles: Record<string, string[]> = {
  "word-to-pdf": ["optimize-resume-for-ats", "ultimate-guide-pdf-management"],
  "image-to-pdf": [
    "how-to-convert-images-to-pdf-guide",
    "image-optimization-web-performance",
    "ultimate-guide-pdf-management",
  ],
  "pdf-tools": [
    "ultimate-guide-pdf-management",
    "how-to-convert-images-to-pdf-guide",
    "privacy-first-tools-local-processing",
  ],
  "text-converter": ["mastering-markdown-guide"],
  "unit-converter": ["complete-guide-unit-conversion"],
  "qr-tools": ["qr-codes-explained-how-they-work", "privacy-first-tools-local-processing"],
  "markdown-editor": ["mastering-markdown-guide"],
  "color-tools": [
    "understanding-color-formats-hex-rgb-hsl",
    "developer-guide-color-theory-css-gradients",
  ],
  "timer-tools": ["pomodoro-technique-science-focus"],
  "resume-builder": ["optimize-resume-for-ats"],
  "fake-data-generator": ["fake-data-generation-software-testing"],
  "image-compressor": ["image-optimization-web-performance", "how-to-convert-images-to-pdf-guide"],
  "age-calculator": [],
  "typing-test": ["improve-typing-speed-accuracy-30-days", "pomodoro-technique-science-focus"],
};

const articleArticles: Record<string, string[]> = {
  "ultimate-guide-pdf-management": [
    "how-to-convert-images-to-pdf-guide",
    "privacy-first-tools-local-processing",
    "optimize-resume-for-ats",
  ],
  "pomodoro-technique-science-focus": [
    "improve-typing-speed-accuracy-30-days",
    "mastering-markdown-guide",
    "privacy-first-tools-local-processing",
  ],
  "image-optimization-web-performance": [
    "how-to-convert-images-to-pdf-guide",
    "developer-guide-color-theory-css-gradients",
    "privacy-first-tools-local-processing",
  ],
  "privacy-first-tools-local-processing": [
    "ultimate-guide-pdf-management",
    "qr-codes-explained-how-they-work",
    "fake-data-generation-software-testing",
  ],
  "optimize-resume-for-ats": [
    "ultimate-guide-pdf-management",
    "improve-typing-speed-accuracy-30-days",
    "mastering-markdown-guide",
  ],
  "developer-guide-color-theory-css-gradients": [
    "understanding-color-formats-hex-rgb-hsl",
    "image-optimization-web-performance",
    "mastering-markdown-guide",
  ],
  "fake-data-generation-software-testing": [
    "privacy-first-tools-local-processing",
    "mastering-markdown-guide",
    "complete-guide-unit-conversion",
  ],
  "mastering-markdown-guide": [
    "fake-data-generation-software-testing",
    "developer-guide-color-theory-css-gradients",
    "pomodoro-technique-science-focus",
  ],
  "improve-typing-speed-accuracy-30-days": [
    "pomodoro-technique-science-focus",
    "optimize-resume-for-ats",
    "mastering-markdown-guide",
  ],
  "how-to-convert-images-to-pdf-guide": [
    "ultimate-guide-pdf-management",
    "image-optimization-web-performance",
    "privacy-first-tools-local-processing",
  ],
  "understanding-color-formats-hex-rgb-hsl": [
    "developer-guide-color-theory-css-gradients",
    "image-optimization-web-performance",
    "complete-guide-unit-conversion",
  ],
  "qr-codes-explained-how-they-work": [
    "privacy-first-tools-local-processing",
    "how-to-convert-images-to-pdf-guide",
    "complete-guide-unit-conversion",
  ],
  "complete-guide-unit-conversion": [
    "understanding-color-formats-hex-rgb-hsl",
    "qr-codes-explained-how-they-work",
    "fake-data-generation-software-testing",
  ],
};

const bySlug = (slugs: string[] = []): Blog[] =>
  slugs.flatMap((slug) => blogs.find((b) => b.slug === slug) ?? []);

export const articlesForTool = (toolId: string): Blog[] => bySlug(toolArticles[toolId]);

export const articlesForArticle = (slug: string): Blog[] => bySlug(articleArticles[slug]);

/** The reverse of `toolArticles`, so every tool link has a link back. */
export const toolsForArticle = (slug: string): Tool[] =>
  tools.filter((t) => toolArticles[t.id]?.includes(slug));
