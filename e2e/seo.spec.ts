import { expect, test } from "@playwright/test";
import { toolAnswers } from "../src/data/tool-answers";

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

for (const [id, answers] of Object.entries(toolAnswers)) {
  test(`${id}: visitors and crawlers get the same answers`, async ({ page, request }) => {
    const html = await (await request.get(`/tools/${id}`)).text();
    expect(html).toContain(escapeHtml(answers.summary));
    await page.goto(`/tools/${id}`);
    await expect(page.getByText(answers.summary).first()).toBeVisible();
    for (const { q, a } of answers.faqs) {
      expect(html).toContain(escapeHtml(a));
      await page.getByRole("button", { name: q }).click();
      await expect(page.getByText(a)).toBeVisible();
    }
  });
}

test("a tool links to its article and the article links back", async ({ page, request }) => {
  const html = await (await request.get("/tools/typing-test")).text();
  expect(html).toContain('href="/blog/improve-typing-speed-accuracy-30-days"');

  await page.goto("/tools/typing-test");
  await page.getByRole("link", { name: /Improve Your Typing Speed/ }).click();
  await expect(page).toHaveURL(/improve-typing-speed/);
  await expect(page.getByRole("heading", { name: "Read Next" })).toBeVisible();
  await page.locator("article").getByRole("link", { name: "Typing Speed Test" }).last().click();
  await expect(page).toHaveURL(/typing-test/);
});

test("a downloaded QR code can be read back from the image file", async ({ page }) => {
  const link = "https://example.com/menu?table=7";
  await page.goto("/tools/qr-tools");
  await page.getByPlaceholder(/Enter text, URL/).fill(link);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download QR Code" }).click();
  const file = await (await download).path();

  await page.getByRole("button", { name: "Start Scanner" }).click();
  await page.locator("#qr-reader").getByText("Scan an Image File").click();
  await page.locator('#qr-reader input[type="file"]').setInputFiles({
    name: "qrcode.png",
    mimeType: "image/png",
    buffer: (await import("node:fs")).readFileSync(file),
  });
  await expect(page.locator("textarea[readonly]")).toHaveValue(link);
});

test("llms.txt lists the tools and articles", async ({ request }) => {
  const text = await (await request.get("/llms.txt")).text();
  expect(text).toContain("https://toolzaply.com/tools/qr-tools");
  expect(text).toContain("https://toolzaply.com/blog/qr-codes-explained-how-they-work");
});
