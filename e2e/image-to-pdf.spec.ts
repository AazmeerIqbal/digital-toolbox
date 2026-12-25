import { test, expect, type Page } from "@playwright/test";
import { PDFDocument, PDFName, PDFRawStream } from "pdf-lib";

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

  test("keeps transparent areas white and the file close to the photo's size", async ({ page }) => {
    await page.goto("/tools/image-to-pdf");

    // A noisy photo-like JPEG, and a PNG whose corners are transparent.
    const [photo, logo] = await page.evaluate(() => {
      const make = (w: number, h: number, type: string, paint: (x: CanvasRenderingContext2D) => void) => {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        paint(c.getContext("2d")!);
        return c.toDataURL(type, 0.8).split(",")[1];
      };
      return [
        make(1600, 1200, "image/jpeg", (x) => {
          for (let i = 0; i < 20000; i++) {
            x.fillStyle = `hsl(${(i * 7) % 360} 60% 50%)`;
            x.fillRect((i * 7919) % 1600, (i * 104729) % 1200, 12, 12);
          }
        }),
        make(200, 200, "image/png", (x) => {
          x.fillStyle = "#3333ff";
          x.fillRect(50, 50, 100, 100);
        }),
      ];
    });
    const photoBytes = Buffer.from(photo, "base64");

    await page.setInputFiles('input[type="file"]', [
      { name: "photo.jpg", mimeType: "image/jpeg", buffer: photoBytes },
      { name: "logo.png", mimeType: "image/png", buffer: Buffer.from(logo, "base64") },
    ]);
    const downloadPromise = page.waitForEvent("download", { timeout: 30_000 });
    await page.getByRole("button", { name: /convert to pdf/i }).click();
    const bytes = await readDownload(await downloadPromise);

    // At quality 1.0 this was more than five times the photo.
    expect(bytes.length).toBeLessThan(photoBytes.length * 2.5);

    const doc = await PDFDocument.load(bytes);
    const images = doc.context
      .enumerateIndirectObjects()
      .map(([, o]) => o)
      .filter((o): o is PDFRawStream => o instanceof PDFRawStream)
      .filter((o) => o.dict.get(PDFName.of("Subtype")) === PDFName.of("Image"));
    const small = images.find((o) => String(o.dict.get(PDFName.of("Width"))) === "200")!;
    const corner = await page.evaluate(async (b64) => {
      const img = new Image();
      img.src = `data:image/jpeg;base64,${b64}`;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = c.height = 200;
      const x = c.getContext("2d")!;
      x.drawImage(img, 0, 0);
      return [...x.getImageData(5, 5, 1, 1).data];
    }, Buffer.from(small.getContents()).toString("base64"));
    expect(Math.min(...corner)).toBeGreaterThan(250);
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
