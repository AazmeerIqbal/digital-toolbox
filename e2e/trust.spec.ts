import { expect, test } from "@playwright/test";

test("contact form never claims a message was sent", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel("Name *").fill("Test");
  await page.getByLabel("Subject *").fill("Hello");
  await page.getByLabel("Message *").fill("A question");
  await page.getByRole("button", { name: /email app/i }).click();
  await expect(page.getByText("Opening your email app", { exact: true })).toBeVisible();
  await expect(page.getByText(/message sent/i)).toHaveCount(0);
});

test("articles render tables and a single H1", async ({ page }) => {
  await page.goto("/blog/image-optimization-web-performance");
  await expect(page.getByRole("table")).toBeVisible();
  await expect(page.locator("h1")).toHaveCount(1);
});

test("404 document carries no ad script and is not indexable", async ({ request }) => {
  const html = await (await request.get("/404.html")).text();
  expect(html).not.toContain("adsbygoogle.js");
  expect(html).toContain('content="noindex, follow"');
});

test("the company behind the site is named and linked", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByRole("heading", { name: "Who Runs Toolzaply" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Pen Technologies" })).toHaveAttribute(
    "href",
    "https://www.pen-technologies.com/",
  );
  await page.goto("/blog/image-optimization-web-performance");
  await expect(page.getByRole("link", { name: "Pen Technologies" })).toHaveAttribute("href", "/about");
});
