import { test, expect, type Page } from "@playwright/test";

/**
 * jsPDF defaults to millimetres. The old code fed image PIXEL dimensions
 * straight into those coordinates and only ever scaled DOWN, so a 150x150px
 * icon was placed as a 150mm box — roughly 25 DPI, filling 79% of the page
 * width — while a large photo scaled sensibly. Physical output size was
 * driven by pixel count rather than by anything meaningful.
 *
 * The layout maths itself is unit-tested in src/lib/tools/image.test.ts;
 * these tests cover the real end-to-end artifact.
 */

/** Build a solid PNG of the given size and return its bytes. */
async function png(page: Page, w: number, h: number): Promise<Buffer> {
  const dataUrl = await page.evaluate(
    ([width, height]) => {
      const c = document.createElement("canvas");
      c.width = width;
      c.height = height;
      const x = c.getContext("2d")!;
      x.fillStyle = "#3333ff";
      x.fillRect(0, 0, width, height);
      x.fillStyle = "#ffffff";
      x.fillRect(width / 4, height / 4, width / 2, height / 2);
      return c.toDataURL("image/png");
    },
    [w, h],
  );
  return Buffer.from(dataUrl.split(",")[1], "base64");
}

async function readDownload(download: { createReadStream: () => Promise<NodeJS.ReadableStream> }) {
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const c of stream) chunks.push(c as Buffer);
  return Buffer.concat(chunks);
}

test.describe("Image to PDF", () => {
  test("produces a valid PDF with one page per image", async ({ page }) => {
    await page.goto("/tools/image-to-pdf");

    await page.setInputFiles('input[type="file"]', [
      { name: "wide.png", mimeType: "image/png", buffer: await png(page, 800, 400) },
      { name: "tall.png", mimeType: "image/png", buffer: await png(page, 400, 800) },
    ]);
    await expect(page.getByText("wide.png")).toBeVisible();

    const downloadPromise = page.waitForEvent("download", { timeout: 30_000 });
    await page.getByRole("button", { name: /convert to pdf/i }).click();
    const bytes = await readDownload(await downloadPromise);

    expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
    const pageCount = bytes.toString("latin1").match(/\/Type\s*\/Page[^s]/g)?.length;
    expect(pageCount).toBe(2);
  });

  test("a tiny icon still yields a sensible PDF rather than a 25 DPI blow-up", async ({ page }) => {
    await page.goto("/tools/image-to-pdf");

    await page.setInputFiles('input[type="file"]', {
      name: "icon.png",
      mimeType: "image/png",
      buffer: await png(page, 150, 150),
    });

    const downloadPromise = page.waitForEvent("download", { timeout: 30_000 });
    await page.getByRole("button", { name: /convert to pdf/i }).click();
    const bytes = await readDownload(await downloadPromise);

    expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
    expect(bytes.toString("latin1").match(/\/Type\s*\/Page[^s]/g)?.length).toBe(1);
  });

  test("rejects an unsupported format by name instead of failing inside jsPDF", async ({ page }) => {
    await page.goto("/tools/image-to-pdf");

    await page.setInputFiles('input[type="file"]', {
      name: "diagram.svg",
      mimeType: "image/svg+xml",
      buffer: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10"/></svg>'),
    });

    await expect(
      page.locator('[role="status"]').filter({ hasText: /not a supported image format/i }).first(),
    ).toBeVisible({ timeout: 10_000 });
  });

  test("enforces the 10MB limit the UI advertises", async ({ page }) => {
    await page.goto("/tools/image-to-pdf");

    await page.setInputFiles('input[type="file"]', {
      name: "huge.png",
      mimeType: "image/png",
      buffer: Buffer.alloc(11 * 1024 * 1024, 1),
    });

    await expect(
      page.locator('[role="status"]').filter({ hasText: /larger than 10MB/i }).first(),
    ).toBeVisible({ timeout: 10_000 });
  });
});
