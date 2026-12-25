import { test, expect } from "@playwright/test";
import zlib from "node:zlib";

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
    await expect(page.getByText("Saved in this browser", { exact: true })).toBeVisible({ timeout: 10_000 });

    await page.reload();

    await expect(page.getByLabel("Full Name *")).toHaveValue(
      "Azmeer Iqbal",
    );
    await expect(page.getByLabel("Email *")).toHaveValue("azmeer@example.com");
  });

  test("survives navigating away and back", async ({ page }) => {
    await page.goto("/tools/resume-builder");
    await page.getByLabel("Full Name *").fill("Persisted Person");
    await expect(page.getByText("Saved in this browser", { exact: true })).toBeVisible({ timeout: 10_000 });

    await page.goto("/tools/unit-converter");
    await page.goto("/tools/resume-builder");

    await expect(page.getByLabel("Full Name *")).toHaveValue(
      "Persisted Person",
    );
  });

  test("clear resume empties the form and the stored copy", async ({ page }) => {
    await page.goto("/tools/resume-builder");
    await page.getByLabel("Full Name *").fill("Temporary");
    await expect(page.getByText("Saved in this browser", { exact: true })).toBeVisible({ timeout: 10_000 });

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

test.describe("ATS export", () => {
  test("produces a PDF with a real, extractable text layer", async ({ page }) => {
    await page.goto("/tools/resume-builder");

    await page.getByLabel("Full Name *").fill("Azmeer Iqbal");
    await page.getByLabel("Job Title").fill("Senior Engineer");
    await page.getByLabel("Email *").fill("azmeer@example.com");

    const downloadPromise = page.waitForEvent("download", { timeout: 60_000 });
    await page.getByRole("button", { name: /download ats version/i }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toBe("Azmeer_Iqbal_resume_ATS.pdf");

    const stream = await download.createReadStream();
    const chunks: Buffer[] = [];
    for await (const c of stream) chunks.push(c as Buffer);
    const bytes = Buffer.concat(chunks);

    expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");

    // The decisive check: the styled export is a JPEG of the resume, so an
    // ATS reads it as empty. This one must contain real text operators.
    const raw = bytes.toString("latin1");
    expect(raw, "PDF should contain font objects, not just an image").toMatch(/\/Type\s*\/Font/);
    expect(raw, "PDF should not be a single embedded image").not.toMatch(/\/Subtype\s*\/Image/);

    // jsPDF Flate-compresses content streams, so inflate them and read the
    // actual text operators — this is essentially what an ATS does.
    const inflated: string[] = [];
    const streamRe = /stream\r?\n/g;
    let m: RegExpExecArray | null;
    while ((m = streamRe.exec(raw)) !== null) {
      const start = m.index + m[0].length;
      const end = raw.indexOf("endstream", start);
      if (end < 0) continue;
      try {
        inflated.push(
          zlib.inflateSync(Buffer.from(raw.slice(start, end), "latin1")).toString("latin1"),
        );
      } catch {
        inflated.push(raw.slice(start, end));
      }
    }
    const content = inflated.join("\n");

    expect(content, "PDF should contain text-showing operators").toMatch(/\bTj\b|\bTJ\b/);
    // And the actual field values must be present as text.
    expect(content).toContain("Azmeer Iqbal");
    expect(content).toContain("Senior Engineer");
    expect(content).toContain("azmeer@example.com");

    // A text resume is a tiny fraction of the rasterised one.
    expect(bytes.length).toBeLessThan(100_000);
  });

  test("handles non-Latin names in the filename", async ({ page }) => {
    await page.goto("/tools/resume-builder");
    // The old sanitiser stripped every non-ASCII character, so "李明"
    // produced "_resume.pdf" and "José Müller" became "Jos_Mller".
    await page.getByLabel("Full Name *").fill("José Müller");

    const downloadPromise = page.waitForEvent("download", { timeout: 60_000 });
    await page.getByRole("button", { name: /download ats version/i }).click();
    expect((await downloadPromise).suggestedFilename()).toBe("José_Müller_resume_ATS.pdf");
  });
});
