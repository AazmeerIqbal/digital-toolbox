import { test, expect } from "@playwright/test";

test.describe("navigation", () => {
  test("mobile menu reaches every page", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/tools/qr-tools");

    // Below md the header previously held only the logo and theme toggle.
    await page.getByRole("button", { name: /open menu/i }).click();

    const menu = page.getByRole("dialog");
    await expect(menu.getByRole("button", { name: /^blog$/i })).toBeVisible();
    await expect(menu.getByRole("link", { name: /resume builder/i })).toBeVisible();

    await menu.getByRole("link", { name: /unit converter/i }).click();
    await expect(page).toHaveURL(/\/tools\/unit-converter$/);
  });

  test("Featured and All Tools navigate without a full page reload", async ({ page }) => {
    await page.goto("/tools/unit-converter");
    // The prerendered page is replaced when the app starts; act only after that.
    await expect(page.locator("main#main-content")).toHaveCount(1);

    // Mark the document; a full reload would discard this.
    await page.evaluate(() => {
      (window as unknown as { __spa?: boolean }).__spa = true;
    });

    // The header nav collapses into a drawer below md.
    const menu = page.getByRole("button", { name: /open menu/i });
    if (await menu.isVisible().catch(() => false)) await menu.click();

    await page.getByRole("button", { name: /^all tools$/i }).click();
    await expect(page).toHaveURL(/\/#tools$/);

    const survived = await page.evaluate(
      () => (window as unknown as { __spa?: boolean }).__spa === true,
    );
    expect(survived, "navigation should stay within the SPA").toBe(true);
  });

  test("navigating to a tool scrolls to the top", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, 2000));
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(500);

    await page.goto("/tools/color-tools");
    await page.waitForTimeout(300);
    // React Router does not reset scroll on its own.
    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(100);
  });

  test("skip link is reachable and targets the main landmark", async ({ page }) => {
    await page.goto("/tools/color-tools");
    // The prerendered page is replaced when the app starts; act only after that.
    await expect(page.locator("main#main-content")).toHaveCount(1);
    await page.keyboard.press("Tab");
    const focused = page.locator(":focus");
    await expect(focused).toHaveText(/skip to content/i);
    await expect(page.locator("main#main-content")).toHaveCount(1);
  });
});
