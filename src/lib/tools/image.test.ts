import { describe, it, expect } from "vitest";
import {
  fitWithin,
  fitWithinCanvasBudget,
  formatBytes,
  hasTransparency,
  pxToMm,
  scaleToFit,
} from "./image";

/** Build RGBA pixel data with one pixel made partially transparent. */
function pixels(count: number, transparentAt?: number): Uint8ClampedArray {
  const data = new Uint8ClampedArray(count * 4).fill(255);
  if (transparentAt !== undefined) data[transparentAt * 4 + 3] = 0;
  return data;
}

describe("hasTransparency", () => {
  it("detects a transparent pixel at ANY index", () => {
    // The old code stepped 8 pixels at a time, so only indices divisible by 8
    // were ever checked. Every one of these was previously a false negative.
    for (const idx of [1, 2, 3, 5, 6, 7, 9, 15, 23, 31]) {
      expect(hasTransparency(pixels(64, idx)), `pixel ${idx}`).toBe(true);
    }
  });

  it("still detects pixels the old sampling happened to catch", () => {
    for (const idx of [0, 8, 16, 24]) {
      expect(hasTransparency(pixels(64, idx)), `pixel ${idx}`).toBe(true);
    }
  });

  it("reports fully opaque data as opaque", () => {
    expect(hasTransparency(pixels(64))).toBe(false);
  });

  it("detects partial alpha, not just fully transparent", () => {
    const data = pixels(16);
    data[7 * 4 + 3] = 254;
    expect(hasTransparency(data)).toBe(true);
  });

  it("handles empty data", () => {
    expect(hasTransparency(new Uint8ClampedArray(0))).toBe(false);
  });
});

describe("fitWithinCanvasBudget", () => {
  it("leaves images that already fit untouched", () => {
    expect(fitWithinCanvasBudget(1920, 1080)).toEqual({
      width: 1920,
      height: 1080,
      scaled: false,
    });
  });

  it("scales a 20MP photo under the iOS canvas limit", () => {
    const r = fitWithinCanvasBudget(5000, 4000);
    expect(r.scaled).toBe(true);
    expect(r.width * r.height).toBeLessThanOrEqual(16_000_000);
    // Aspect ratio must be preserved, or the output is distorted.
    expect(r.width / r.height).toBeCloseTo(5000 / 4000, 2);
  });

  it("never returns a zero dimension for an extreme aspect ratio", () => {
    const r = fitWithinCanvasBudget(100_000, 200);
    expect(r.width).toBeGreaterThan(0);
    expect(r.height).toBeGreaterThan(0);
  });

  it("handles degenerate input", () => {
    expect(fitWithinCanvasBudget(0, 100)).toEqual({ width: 0, height: 0, scaled: false });
  });
});

describe("fitWithin", () => {
  it("preserves aspect ratio when shrinking", () => {
    expect(fitWithin(4000, 3000, 200, 200)).toEqual({ width: 200, height: 150 });
    expect(fitWithin(3000, 4000, 200, 200)).toEqual({ width: 150, height: 200 });
  });

  it("does not upscale", () => {
    expect(fitWithin(50, 50, 200, 200)).toEqual({ width: 50, height: 50 });
  });
});

describe("scaleToFit", () => {
  it("scales up as well as down, keeping aspect", () => {
    // A small icon must fill the page box rather than printing at ~25 DPI.
    const r = scaleToFit(150, 150, 190, 277);
    expect(r.width).toBeCloseTo(190, 6);
    expect(r.height).toBeCloseTo(190, 6);
  });

  it("fits a landscape photo by width", () => {
    const r = scaleToFit(1920, 1080, 190, 277);
    expect(r.width).toBeCloseTo(190, 6);
    expect(r.height).toBeCloseTo(106.875, 3);
  });
});

describe("pxToMm", () => {
  it("converts at 96dpi", () => {
    expect(pxToMm(96)).toBeCloseTo(25.4, 9);
    // A 150px icon is ~39.7mm, not the 150mm the old code used.
    expect(pxToMm(150)).toBeCloseTo(39.6875, 4);
  });
});

describe("formatBytes", () => {
  it("formats across magnitudes", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(5 * 1024 ** 2)).toBe("5.0 MB");
  });

  it("does not emit 'undefined' past the unit table", () => {
    // The old helper indexed a 4-entry array and produced "1.0 undefined".
    expect(formatBytes(1024 ** 5)).toBe("1.0 PB");
    expect(formatBytes(1024 ** 8)).toMatch(/PB$/);
  });

  it("handles invalid input", () => {
    expect(formatBytes(NaN)).toBe("—");
    expect(formatBytes(-1)).toBe("—");
  });
});
