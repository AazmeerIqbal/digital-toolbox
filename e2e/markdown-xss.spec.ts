import { test, expect } from "@playwright/test";

/**
 * Regression tests for a stored XSS in the markdown preview.
 *
 * The original implementation hand-rolled a markdown-to-HTML converter that
 * never escaped anything, then fed the result to dangerouslySetInnerHTML.
 * Any raw HTML in the source executed on the site's own origin, and because
 * the document is persisted to localStorage and re-rendered on load, the
 * payload re-fired on every subsequent visit.
 */
test.describe("markdown preview must not execute injected HTML", () => {
  test.beforeEach(async ({ page }) => {
    // Any dialog opening at all means a payload executed.
    page.on("dialog", async (d) => {
      await d.dismiss();
      throw new Error(`XSS executed: ${d.type()} "${d.message()}"`);
    });
    await page.goto("/tools/markdown-editor");
  });

  const payloads = [
    { name: "img onerror", src: `<img src=x onerror="window.__xss=1">` },
    { name: "details ontoggle", src: `<details open ontoggle="window.__xss=1">x</details>` },
    { name: "svg onload", src: `<svg onload="window.__xss=1"></svg>` },
    { name: "inside code span", src: "`<img src=x onerror=\"window.__xss=1\">`" },
    { name: "inside heading", src: `# <img src=x onerror="window.__xss=1">` },
  ];

  for (const { name, src } of payloads) {
    test(`does not execute: ${name}`, async ({ page }) => {
      const editor = page.getByRole("textbox").first();
      await editor.fill(src);

      // Give any injected handler a chance to run before asserting.
      await page.waitForTimeout(400);

      const fired = await page.evaluate(() => (window as never as { __xss?: number }).__xss);
      expect(fired, `payload executed: ${src}`).toBeUndefined();
    });
  }

  test("javascript: links are neutralised", async ({ page }) => {
    await page.getByRole("textbox").first().fill(`[click](javascript:window.__xss=1)`);
    await page.waitForTimeout(300);

    const hrefs = await page.locator("a").evaluateAll((as) =>
      as.map((a) => a.getAttribute("href") ?? ""),
    );
    expect(hrefs.some((h) => h.toLowerCase().startsWith("javascript:"))).toBe(false);
  });

  test("renders the text content rather than swallowing it", async ({ page }) => {
    // Escaping must not mean "delete" — prose containing < and > must survive.
    await page.getByRole("textbox").first().fill("Array<string> and 5 < 6 && 7 > 3");
    await page.waitForTimeout(300);

    // Below lg the panes are tabbed, so the preview must be selected first.
    const previewTab = page.getByRole("tab", { name: /^preview$/i });
    if (await previewTab.isVisible().catch(() => false)) await previewTab.click();

    const preview = page.getByRole("region", { name: /preview/i });
    await expect(preview).toContainText("Array<string>");
    await expect(preview).toContainText("5 < 6 && 7 > 3");
  });
});
