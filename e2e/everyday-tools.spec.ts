import { readFile } from "node:fs/promises";
import { test, expect, type Page } from "@playwright/test";

/** Draw a picture in the page and return it as an uploadable file. */
async function picture(page: Page, name: string, type: string, w: number, h: number, quality = 0.95) {
  const base64 = await page.evaluate(
    async ([type, w, h, quality]) => {
      const canvas = document.createElement("canvas");
      canvas.width = w as number;
      canvas.height = h as number;
      const ctx = canvas.getContext("2d")!;
      const wash = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      wash.addColorStop(0, "#1144aa");
      wash.addColorStop(1, "#ffcc88");
      ctx.fillStyle = wash;
      // PNGs keep a transparent border, JPEGs are filled to the edge.
      const inset = type === "image/png" ? 10 : 0;
      ctx.fillRect(inset, inset, canvas.width - inset * 2, canvas.height - inset * 2);
      return canvas.toDataURL(type as string, quality as number).split(",")[1];
    },
    [type, w, h, quality],
  );
  return { name, mimeType: type, buffer: Buffer.from(base64, "base64") };
}

test("Image Compressor keeps good files when one is broken, and never returns a larger file", async ({ page }) => {
  await page.goto("/tools/image-compressor");
  await page.locator('input[type="file"]').first().setInputFiles([
    await picture(page, "large.jpg", "image/jpeg", 5200, 3600),
    { name: "broken.jpg", mimeType: "image/jpeg", buffer: Buffer.from("not an image") },
    await picture(page, "small.jpg", "image/jpeg", 300, 200, 0.05),
  ]);
  await expect(page.getByText(/This browser cannot open broken\.jpg/).first()).toBeVisible();
  await expect(page.getByText(/Kept your original/)).toBeVisible();
  await expect(page.getByText(/Resized to \d+ × \d+ pixels/)).toBeVisible();
});

test("Image Compressor names the file after its real format when WebP is unavailable", async ({ page }) => {
  // Safari answers a request for WebP with a PNG.
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (cb, type, quality) {
      real.call(
        this,
        (blob) => cb(blob && type === "image/webp" ? new Blob([blob.slice(0, 50)], { type: "image/png" }) : blob),
        "image/png",
        quality,
      );
    };
  });
  await page.goto("/tools/image-compressor");
  await page.locator('input[type="file"]').first().setInputFiles(await picture(page, "logo.png", "image/png", 400, 400));
  await expect(page.getByText(".png", { exact: true })).toBeVisible();
  await expect(page.getByText(".webp", { exact: true })).toHaveCount(0);
});

test("Markdown Notepad exports a web page and restores the text after a reload", async ({ page }) => {
  await page.goto("/tools/markdown-editor");
  const editor = page.getByRole("textbox").first();
  await editor.fill("# Plan <b>\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n\n- [x] done\n\n<script>window.bad = 1</script>");
  await expect(page.locator("table td").first()).toHaveText("1");

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: ".html" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("document.html");
  const html = await readFile(await download.path(), "utf8");
  expect(html).toContain("<title>Plan &lt;b&gt;</title>");
  expect(html).toContain("<td>1</td>");
  expect(html).not.toContain("<script>");

  await page.waitForTimeout(900);
  await page.reload();
  await expect(editor).toHaveValue(/^# Plan/);
});

test("Timers: breaks, a typed countdown, and one sound at the end", async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __notes: number };
    w.__notes = 0;
    const real = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () {
      w.__notes += 1;
      return real.call(this);
    };
  });
  await page.clock.install();
  await page.goto("/tools/timer-tools");

  await page.getByRole("button", { name: "Short break" }).click();
  // The untouched countdown also reads 05:00.
  await expect(page.getByText("25:00", { exact: true })).toHaveCount(0);
  await expect(page.getByText("05:00", { exact: true })).toHaveCount(2);
  await page.getByRole("button", { name: "Start Pomodoro timer" }).click();
  await page.clock.runFor(5 * 60_000 + 500);
  await expect(page.getByText(/Break over/)).toBeVisible();
  // One chime is two notes.
  expect(await page.evaluate(() => (window as unknown as { __notes: number }).__notes)).toBe(2);

  // Typing a time and pressing play straight away uses the typed time.
  await page.getByRole("spinbutton").fill("2");
  await page.getByRole("button", { name: "Start countdown" }).click();
  await page.clock.runFor(30_000);
  await page.getByRole("button", { name: "Pause countdown" }).click();
  await expect(page.getByText(/^01:(29|30)$/)).toBeVisible();
});

test("Age Calculator counts the day after a short month and greets a birthday", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 2, 1, 12));
  await page.goto("/tools/age-calculator");
  const date = page.locator('input[type="date"]');
  const calculate = page.getByRole("button", { name: /calculate/i });
  await date.fill("2000-01-31");
  await calculate.click();
  await expect(page.locator("main")).toContainText(/26\s*years?.*1\s*months?.*1\s*days?/is);
  await date.fill("2000-03-01");
  await calculate.click();
  await expect(page.getByText(/Happy birthday/)).toBeVisible();
});
