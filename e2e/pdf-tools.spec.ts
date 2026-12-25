import { test, expect } from "@playwright/test";
import path from "path";
import { fileURLToPath } from "url";
import { isAppError } from "./tools";

// The project is ESM, so __dirname is not defined.
const FIXTURE = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "fixtures",
  "sample.pdf",
);

/**
 * Extract Text was broken on every PDF: GlobalWorkerOptions.workerSrc was
 * pinned to a pdf.js CDN build whose version did not match the installed
 * pdfjs-dist, and the worker rejects on a version mismatch. The failure
 * surfaced only as a generic "Failed to extract text" toast.
 */
test.describe("PDF Tools — extract text", () => {
  test("extracts real text from a PDF, preserving line structure", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => isAppError(e.message) && errors.push(e.message));

    await page.goto("/tools/pdf-tools");

    await page.getByRole("heading", { name: /extract text/i }).click();
    await page.setInputFiles('input[type="file"]', FIXTURE);
    await expect(page.getByText("sample.pdf")).toBeVisible();

    await page.getByRole("button", { name: /^extract text$/i }).click();

    const output = page.locator("textarea").first();
    await expect(output).toHaveValue(/Toolzaply extraction test/, { timeout: 30_000 });

    const text = await output.inputValue();

    // Both pages must be present, in order.
    expect(text).toContain("--- Page 1 ---");
    expect(text).toContain("--- Page 2 ---");
    expect(text).toContain("Only line of page two.");
    expect(text.indexOf("Page 1")).toBeLessThan(text.indexOf("Page 2"));

    // Line structure must survive. The old code joined every item with a
    // space and collapsed all whitespace, flattening each page to one line.
    const page1 = text.slice(text.indexOf("--- Page 1 ---"), text.indexOf("--- Page 2 ---"));
    expect(page1.trim().split("\n").filter((l) => l.trim()).length).toBeGreaterThan(2);

    expect(errors).toEqual([]);
  });

  test("reports a specific reason when the file is not a real PDF", async ({ page }) => {
    await page.goto("/tools/pdf-tools");
    await page.getByRole("heading", { name: /extract text/i }).click();

    await page.setInputFiles('input[type="file"]', {
      name: "fake.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("this is definitely not a pdf"),
    });
    await page.getByRole("button", { name: /^extract text$/i }).click();

    // Must not sit in a loading state forever, and must name the real cause
    // rather than a generic "please try again".
    const toast = page
      .locator('[role="status"]')
      .filter({ hasText: /could not extract text/i })
      .first();
    await expect(toast).toBeVisible({ timeout: 30_000 });
    await expect(toast).toContainText(/not a valid PDF|damaged/i);

    // The button must be usable again, not stuck in a processing state.
    await expect(page.getByRole("button", { name: /^extract text$/i })).toBeEnabled();
  });
});

test.describe("PDF Tools — keyboard and validation", () => {
  test("the tool selector is operable by keyboard", async ({ page }) => {
    await page.goto("/tools/pdf-tools");

    const tablist = page.getByRole("tablist");
    await expect(tablist).toBeVisible();

    // Previously six divs with onClick: no role, no tabIndex, no key
    // handler — a keyboard user could never leave the default tool.
    const merge = page.getByRole("tab", { name: /merge/i });
    await merge.focus();
    await expect(merge).toHaveAttribute("aria-selected", "true");

    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { selected: true })).not.toHaveText(/^Merge/i);
  });

  test("reports page-range fragments it cannot use", async ({ page }) => {
    await page.goto("/tools/pdf-tools");
    await page.getByRole("tab", { name: /split/i }).click();

    await page.setInputFiles('input[type="file"]', FIXTURE);
    await expect(page.getByText("sample.pdf")).toBeVisible();

    // The fixture has 2 pages; 9-12 cannot be satisfied.
    await page.getByPlaceholder(/1-3/).fill("1, 9-12");
    await page.getByRole("button", { name: /^split pdf$/i }).click();

    await expect(
      page.locator('[role="status"]').filter({ hasText: /could not be used/i }).first(),
    ).toBeVisible({ timeout: 15_000 });
  });
});

test.describe("PDF Tools — extract images", () => {
  const IMAGE_FIXTURE = path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    "fixtures",
    "with-image.pdf",
  );

  test("extracts Flate-encoded images, deduplicated across pages", async ({ page }) => {
    await page.goto("/tools/pdf-tools");
    await page.getByRole("tab", { name: /extract images/i }).click();
    await page.setInputFiles('input[type="file"]', IMAGE_FIXTURE);
    await expect(page.getByText("with-image.pdf")).toBeVisible();

    await page.getByRole("button", { name: /^extract images$/i }).click();

    // The old decoder used DecompressionStream("deflate-raw") against
    // zlib-framed /FlateDecode data, so this always reported "No images
    // found" for PNG-sourced PDFs — i.e. most non-photographic PDFs.
    await expect(
      page.locator('[role="status"]').filter({ hasText: /extracted 1 image/i }).first(),
    ).toBeVisible({ timeout: 30_000 });

    // The same logo on both pages must be listed once, not twice.
    const thumbs = page.locator('img[src^="blob:"]');
    await expect(thumbs).toHaveCount(1);

    const download = page.waitForEvent("download");
    await thumbs.first().click();
    expect((await download).suggestedFilename()).toBe("with-image-page-1-image-1.png");
  });
});
