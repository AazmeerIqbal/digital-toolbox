import { test, expect, type Page } from "@playwright/test";
import { TOOL_ROUTES, isAppError } from "./tools";

/** Collect every console error and uncaught exception raised on a page. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error" && isAppError(msg.text())) errors.push(msg.text());
  });
  page.on("pageerror", (err) => {
    if (isAppError(err.message)) errors.push(`pageerror: ${err.message}`);
  });
  return errors;
}

test.describe("every tool loads cleanly", () => {
  for (const { slug, name } of TOOL_ROUTES) {
    test(`${name} renders without console errors`, async ({ page }) => {
      const errors = watchErrors(page);

      const res = await page.goto(`/tools/${slug}`);
      expect(res?.status(), `${slug} should return 200`).toBeLessThan(400);

      // The tool's own h1 must be present: proves hydration completed and the
      // lazy chunk resolved, not merely that the prerendered shell was served.
      await expect(page.locator("h1")).toBeVisible();
      await page.waitForLoadState("networkidle").catch(() => {});

      expect(errors, `${slug} logged errors:\n${errors.join("\n")}`).toEqual([]);
    });
  }
});

test.describe("interaction smoke", () => {
  // Clicking the primary control of each tool is where crashes like a call to
  // an undefined setter actually surface; a bare page load will not find them.
  test("unit converter category tiles do not throw", async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("/tools/unit-converter");

    for (const label of ["weight", "temperature", "volume", "data", "length"]) {
      await page.getByRole("heading", { name: new RegExp(`^${label}$`, "i") }).click();
    }

    expect(errors, `category clicks logged:\n${errors.join("\n")}`).toEqual([]);
  });
});
