import { test, expect } from "@playwright/test";

/**
 * The resume builder kept everything in component state with no persistence
 * and no navigation guard, so a refresh, a crash, or one mis-click on a
 * header link that does a full page load discarded half an hour of typing.
 */
test.describe("Resume Builder persistence", () => {
  test("restores the resume after a reload", async ({ page }) => {
    await page.goto("/tools/resume-builder");

    // Selecting by label also pins the fix that associated them with their
    // inputs; previously every field was an unnamed "edit text".
    await page.getByLabel("Full Name *").fill("Azmeer Iqbal");
    await page.getByLabel("Email *").fill("azmeer@example.com");

    // Wait past the 500ms autosave debounce.
    await expect(page.getByText(/saved in this browser/i)).toBeVisible({ timeout: 10_000 });

    await page.reload();

    await expect(page.getByLabel("Full Name *")).toHaveValue(
      "Azmeer Iqbal",
    );
    await expect(page.getByLabel("Email *")).toHaveValue("azmeer@example.com");
  });

  test("survives navigating away and back", async ({ page }) => {
    await page.goto("/tools/resume-builder");
    await page.getByLabel("Full Name *").fill("Persisted Person");
    await expect(page.getByText(/saved in this browser/i)).toBeVisible({ timeout: 10_000 });

    await page.goto("/tools/unit-converter");
    await page.goto("/tools/resume-builder");

    await expect(page.getByLabel("Full Name *")).toHaveValue(
      "Persisted Person",
    );
  });

  test("clear resume empties the form and the stored copy", async ({ page }) => {
    await page.goto("/tools/resume-builder");
    await page.getByLabel("Full Name *").fill("Temporary");
    await expect(page.getByText(/saved in this browser/i)).toBeVisible({ timeout: 10_000 });

    await page.getByRole("button", { name: /clear resume/i }).click();
    await expect(page.getByLabel("Full Name *")).toHaveValue("");

    await page.reload();
    await expect(page.getByLabel("Full Name *")).toHaveValue("");
  });

  test("exports a real PDF", async ({ page }) => {
    await page.goto("/tools/resume-builder");
    await page.getByLabel("Full Name *").fill("Export Test");

    const downloadPromise = page.waitForEvent("download", { timeout: 60_000 });
    await page.getByRole("button", { name: /download pdf/i }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(/\.pdf$/);

    const stream = await download.createReadStream();
    const chunks: Buffer[] = [];
    for await (const c of stream) chunks.push(c as Buffer);
    expect(Buffer.concat(chunks).subarray(0, 5).toString()).toBe("%PDF-");
  });
});
