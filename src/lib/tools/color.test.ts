import { describe, it, expect } from "vitest";
import {
  contrastRatio,
  generateHarmony,
  hexToHsl,
  hexToRgb,
  hslToHex,
  normalizeHex,
  parseColor,
  relativeLuminance,
  rgbToCmyk,
  rgbToHex,
  rgbToHsl,
  wcagCheck,
} from "./color";

describe("parseColor", () => {
  it("reads rgb, hsl, bare numbers and hex", () => {
    expect(parseColor("rgb(255, 99, 72)")).toBe("#ff6348");
    expect(parseColor("255, 99, 72")).toBe("#ff6348");
    expect(parseColor("rgb(255 99 72 / 50%)")).toBe("#ff6348");
    expect(parseColor("rgba(255, 99, 72, 0.5)")).toBe("#ff6348");
    expect(parseColor("hsl(0, 100%, 50%)")).toBe("#ff0000");
    expect(parseColor("hsl(120deg 100% 25%)")).toBe("#008000");
    expect(parseColor("#F63")).toBe("#ff6633");
  });

  it("rejects values out of range and half-typed input", () => {
    for (const bad of ["", "rgb(", "rgb(256, 0, 0)", "300, 1, 1", "rgb(10%, 20%, 30%)", "hsl(400, 1%, 1%)", "1, 2", "red"]) {
      expect(parseColor(bad), bad).toBeNull();
    }
  });
});

describe("normalizeHex", () => {
  it("accepts 3-digit shorthand", () => {
    // Previously returned null, so the RGB and HSL cards vanished while the
    // CSS preview still showed the colour.
    expect(normalizeHex("#f00")).toBe("#ff0000");
    expect(normalizeHex("abc")).toBe("#aabbcc");
  });

  it("accepts 6-digit, with or without the hash, any case", () => {
    expect(normalizeHex("#3B82F6")).toBe("#3b82f6");
    expect(normalizeHex("3b82f6")).toBe("#3b82f6");
  });

  it("tolerates surrounding whitespace from a paste", () => {
    expect(normalizeHex("  #3b82f6 ")).toBe("#3b82f6");
  });

  it("accepts 8- and 4-digit forms by dropping alpha", () => {
    expect(normalizeHex("#3b82f6ff")).toBe("#3b82f6");
    expect(normalizeHex("#f00f")).toBe("#ff0000");
  });

  it("rejects genuinely invalid input", () => {
    expect(normalizeHex("")).toBeNull();
    expect(normalizeHex("#12345")).toBeNull();
    expect(normalizeHex("#gggggg")).toBeNull();
    expect(normalizeHex("rgb(1,2,3)")).toBeNull();
  });
});

describe("hex <-> rgb <-> hsl", () => {
  it("converts a known colour correctly", () => {
    expect(hexToRgb("#3b82f6")).toEqual({ r: 59, g: 130, b: 246 });
    // Tailwind blue-500 is hsl(217.2, 91.2%, 59.8%).
    expect(hexToHsl("#3b82f6")).toEqual({ h: 217, s: 91, l: 60 });
  });

  it("handles the achromatic cases", () => {
    expect(rgbToHsl({ r: 255, g: 255, b: 255 })).toEqual({ h: 0, s: 0, l: 100 });
    expect(rgbToHsl({ r: 0, g: 0, b: 0 })).toEqual({ h: 0, s: 0, l: 0 });
    expect(rgbToHsl({ r: 128, g: 128, b: 128 })).toEqual({ h: 0, s: 0, l: 50 });
  });

  it("never reports hue 360, which is not canonical", () => {
    // #ff0001 used to round up to hsl(360, 100%, 50%).
    expect(rgbToHsl({ r: 255, g: 0, b: 1 }).h).toBe(0);
    for (let b = 0; b < 8; b++) {
      expect(rgbToHsl({ r: 255, g: 0, b }).h).toBeLessThan(360);
    }
  });

  it("round-trips rgb -> hex -> rgb exactly", () => {
    for (const c of [
      { r: 0, g: 0, b: 0 },
      { r: 255, g: 255, b: 255 },
      { r: 59, g: 130, b: 246 },
      { r: 1, g: 2, b: 3 },
    ]) {
      expect(hexToRgb(rgbToHex(c))).toEqual(c);
    }
  });

  it("round-trips hsl -> hex -> hsl within rounding tolerance", () => {
    for (const h of [0, 60, 120, 180, 240, 300]) {
      const out = hexToHsl(hslToHex({ h, s: 100, l: 50 }))!;
      expect(out.h).toBe(h % 360);
      expect(out.s).toBe(100);
      expect(out.l).toBe(50);
    }
  });

  it("clamps out-of-range channels rather than emitting bad hex", () => {
    expect(rgbToHex({ r: 300, g: -10, b: 128 })).toBe("#ff0080");
  });
});

describe("rgbToCmyk", () => {
  it("converts the primaries", () => {
    expect(rgbToCmyk({ r: 0, g: 0, b: 0 })).toEqual({ c: 0, m: 0, y: 0, k: 100 });
    expect(rgbToCmyk({ r: 255, g: 255, b: 255 })).toEqual({ c: 0, m: 0, y: 0, k: 0 });
    expect(rgbToCmyk({ r: 255, g: 0, b: 0 })).toEqual({ c: 0, m: 100, y: 100, k: 0 });
  });
});

describe("WCAG contrast", () => {
  it("matches the known reference ratios", () => {
    const white = { r: 255, g: 255, b: 255 };
    const black = { r: 0, g: 0, b: 0 };
    // Maximum possible contrast is exactly 21:1.
    expect(contrastRatio(white, black)).toBeCloseTo(21, 10);
    expect(contrastRatio(white, white)).toBeCloseTo(1, 10);
  });

  it("is symmetric", () => {
    const a = { r: 59, g: 130, b: 246 };
    const b = { r: 255, g: 255, b: 255 };
    expect(contrastRatio(a, b)).toBeCloseTo(contrastRatio(b, a), 12);
  });

  it("computes relative luminance per the spec", () => {
    expect(relativeLuminance({ r: 255, g: 255, b: 255 })).toBeCloseTo(1, 10);
    expect(relativeLuminance({ r: 0, g: 0, b: 0 })).toBeCloseTo(0, 10);
    // Pure green carries most of the luminance weight.
    expect(relativeLuminance({ r: 0, g: 255, b: 0 })).toBeCloseTo(0.7152, 4);
  });

  it("flags the badge colours the compressor used as failing AA", () => {
    const white = { r: 255, g: 255, b: 255 };
    // white on yellow-500 measured ~1.92:1
    expect(wcagCheck(white, hexToRgb("#eab308")!).aaNormal).toBe(false);
    // white on green-700 passes
    expect(wcagCheck(white, hexToRgb("#15803d")!).aaNormal).toBe(true);
  });

  it("applies the correct thresholds", () => {
    const r = wcagCheck(hexToRgb("#767676")!, { r: 255, g: 255, b: 255 });
    expect(r.ratio).toBeGreaterThanOrEqual(4.5); // the classic AA boundary grey
    expect(r.aaNormal).toBe(true);
    expect(r.aaaNormal).toBe(false);
  });
});

describe("generateHarmony", () => {
  it("derives from the chosen colour instead of a random hue", () => {
    const base = "#3b82f6";
    // Deterministic: the same input must give the same palette every time.
    expect(generateHarmony(base, "triadic")).toEqual(generateHarmony(base, "triadic"));
    // And the base colour must actually appear in it.
    expect(generateHarmony(base, "triadic")).toContain(base);
  });

  it("places the complement opposite on the wheel", () => {
    const [first, second] = generateHarmony("#3b82f6", "complementary");
    const a = hexToHsl(first)!;
    const b = hexToHsl(second)!;
    expect(Math.abs(((b.h - a.h + 360) % 360) - 180)).toBeLessThanOrEqual(1);
  });

  it("keeps monochromatic variants on one hue", () => {
    const hues = generateHarmony("#3b82f6", "monochromatic").map((h) => hexToHsl(h)!.h);
    // Allow a little drift from integer rounding at the extremes.
    for (const h of hues) expect(Math.abs(h - hues[2])).toBeLessThanOrEqual(2);
  });

  it("returns five colours for every harmony", () => {
    for (const harmony of [
      "complementary", "analogous", "triadic",
      "split-complementary", "tetradic", "monochromatic",
    ] as const) {
      expect(generateHarmony("#3b82f6", harmony)).toHaveLength(5);
    }
  });

  it("returns nothing for an invalid base", () => {
    expect(generateHarmony("nope", "triadic")).toEqual([]);
  });
});
