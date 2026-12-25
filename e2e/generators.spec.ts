import { test, expect } from "@playwright/test";

test("Color Tools converts a typed RGB value to HEX", async ({ page }) => {
  await page.goto("/tools/color-tools");
  // The page is titled "RGB to HEX Converter" but used to reject RGB input.
  await page.locator("#hex-input").fill("rgb(255, 99, 72)");
  await expect(page.getByText("#ff6348", { exact: true })).toBeVisible();
  await expect(page.locator("#hex-input")).toHaveAttribute("aria-invalid", "false");
});

test("Fake Data Generator makes new data on each click, and repeats a seed", async ({ page }) => {
  await page.goto("/tools/fake-data-generator");
  const generate = page.getByRole("button", { name: "Generate Data" });
  const output = page.locator("textarea");

  await generate.click();
  const first = await output.inputValue();
  const seed = (await page.getByText(/^Seed: \d+$/).innerText()).replace(/\D/g, "");

  // The seed used to be typed into the box, so a second click changed nothing.
  await generate.click();
  await expect(output).not.toHaveValue(first);

  await page.locator("#seed").fill(seed);
  await generate.click();
  await expect(output).toHaveValue(first);

  await page.locator("#seed").fill("abc");
  await generate.click();
  await expect(page.locator('[role="status"]').filter({ hasText: /seed not usable/i }).first()).toBeVisible();
  await expect(output).toHaveValue(first);
});
