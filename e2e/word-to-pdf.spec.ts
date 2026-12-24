import { test, expect, type Page } from "@playwright/test";
import path from "path";
import { fileURLToPath } from "url";
import zlib from "node:zlib";

const FIXTURES = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures");

/**
 * Output was hardcoded to A4 portrait regardless of the document. A US
 * Letter docx was squeezed into A4, leaving about an inch of blank page at
 * the foot of every sheet with content shrunk ~8%; a landscape section was
 * letterboxed into the top half of a portrait page at half scale.
 */

/** Read the /MediaBox of the first page, in points. */
function firstMediaBox(bytes: Buffer): { width: number; height: number } | null {
  const raw = bytes.toString("latin1");
  const direct = /\/MediaBox\s*\[\s*([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s*\]/.exec(raw);
  if (direct) {
    return {
      width: Number(direct[3]) - Number(direct[1]),
      height: Number(direct[4]) - Number(direct[2]),
    };
  }
  // Object streams may be compressed; inflate and retry.
  const streamRe = /stream\r?\n/g;
  let m: RegExpExecArray | null;
  while ((m = streamRe.exec(raw)) !== null) {
    const start = m.index + m[0].length;
    const end = raw.indexOf("endstream", start);
    if (end < 0) continue;
    try {
      const text = zlib.inflateSync(Buffer.from(raw.slice(start, end), "latin1")).toString("latin1");
      const hit = /\/MediaBox\s*\[\s*([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s*\]/.exec(text);
      if (hit) {
        return {
          width: Number(hit[3]) - Number(hit[1]),
          height: Number(hit[4]) - Number(hit[2]),
        };
      }
    } catch {
      /* not a deflate stream */
    }
  }
  return null;
}

async function convert(page: Page, fixture: string): Promise<Buffer> {
  await page.goto("/tools/word-to-pdf");
  await page.setInputFiles('input[type="file"]', path.join(FIXTURES, fixture));

  // Rendering the preview must finish before the export button is usable.
  const download = page.waitForEvent("download", { timeout: 90_000 });
  await page.getByRole("button", { name: /download pdf/i }).click({ timeout: 60_000 });

  const stream = await (await download).createReadStream();
  const chunks: Buffer[] = [];
  for await (const c of stream) chunks.push(c as Buffer);
  return Buffer.concat(chunks);
}

test.describe("Word to PDF", () => {
  // The conversion rasterises each page; give it room on slower machines.
  test.slow();

  test("an A4 document produces an A4 page", async ({ page }) => {
    const box = firstMediaBox(await convert(page, "a4.docx"));
    expect(box, "should find a MediaBox").not.toBeNull();
    // A4 is 595.28 x 841.89pt. Allow a point of rounding from the CSS px
    // round-trip the renderer goes through.
    expect(box!.width).toBeGreaterThan(590);
    expect(box!.width).toBeLessThan(601);
    expect(box!.height).toBeGreaterThan(835);
    expect(box!.height).toBeLessThan(848);
  });

  test("a US Letter document produces a Letter page, not A4", async ({ page }) => {
    const box = firstMediaBox(await convert(page, "letter.docx"));
    expect(box).not.toBeNull();
    // Letter is 612 x 792pt. The old code emitted 595x842 and left ~72pt of
    // blank space at the bottom of every page.
    expect(box!.width).toBeGreaterThan(606);
    expect(box!.width).toBeLessThan(618);
    expect(box!.height).toBeGreaterThan(786);
    expect(box!.height).toBeLessThan(798);
    // Decisive: it must NOT be A4's height.
    expect(Math.abs(box!.height - 841.89)).toBeGreaterThan(10);
  });

  test("a landscape document produces a landscape page", async ({ page }) => {
    const box = firstMediaBox(await convert(page, "landscape.docx"));
    expect(box).not.toBeNull();
    // The old code forced portrait, so content was letterboxed at half scale.
    expect(box!.width).toBeGreaterThan(box!.height);
  });
});
