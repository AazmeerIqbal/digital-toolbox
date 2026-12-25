/**
 * Colour conversion and WCAG contrast.
 */

export interface Rgb {
  r: number;
  g: number;
  b: number;
}
export interface Hsl {
  h: number;
  s: number;
  l: number;
}

/**
 * Normalise any accepted hex form to #rrggbb.
 *
 * The previous regex required exactly six digits, so `#f00` returned null and
 * both the RGB and HSL cards simply vanished with no explanation — while the
 * CSS preview, which does accept shorthand, happily showed the colour.
 */
export function normalizeHex(input: string): string | null {
  const s = input.trim().replace(/^#/, "");
  if (/^[\da-f]{3}$/i.test(s)) {
    return "#" + s.split("").map((c) => c + c).join("").toLowerCase();
  }
  if (/^[\da-f]{4}$/i.test(s)) {
    // #rgba — drop alpha, which the converter does not represent.
    return "#" + s.slice(0, 3).split("").map((c) => c + c).join("").toLowerCase();
  }
  if (/^[\da-f]{6}$/i.test(s)) return "#" + s.toLowerCase();
  if (/^[\da-f]{8}$/i.test(s)) return "#" + s.slice(0, 6).toLowerCase();
  return null;
}

export function hexToRgb(hex: string): Rgb | null {
  const normalized = normalizeHex(hex);
  if (!normalized) return null;
  return {
    r: parseInt(normalized.slice(1, 3), 16),
    g: parseInt(normalized.slice(3, 5), 16),
    b: parseInt(normalized.slice(5, 7), 16),
  };
}

export function rgbToHex({ r, g, b }: Rgb): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return "#" + [r, g, b].map((n) => clamp(n).toString(16).padStart(2, "0")).join("");
}

export function rgbToHsl({ r, g, b }: Rgb): Hsl {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;

  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) };

  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;

  return {
    // % 360 because rounding can produce 360, which is not canonical:
    // #ff0001 used to report hsl(360, 100%, 50%) instead of hsl(0, ...).
    h: Math.round((h / 6) * 360) % 360,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb({ h, s, l }: Hsl): Rgb {
  const hn = ((h % 360) + 360) % 360 / 360;
  const sn = s / 100;
  const ln = l / 100;

  if (sn === 0) {
    const v = Math.round(ln * 255);
    return { r: v, g: v, b: v };
  }

  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  const channel = (t: number) => {
    let tn = t;
    if (tn < 0) tn += 1;
    if (tn > 1) tn -= 1;
    if (tn < 1 / 6) return p + (q - p) * 6 * tn;
    if (tn < 1 / 2) return q;
    if (tn < 2 / 3) return p + (q - p) * (2 / 3 - tn) * 6;
    return p;
  };

  return {
    r: Math.round(channel(hn + 1 / 3) * 255),
    g: Math.round(channel(hn) * 255),
    b: Math.round(channel(hn - 1 / 3) * 255),
  };
}

/**
 * Read a colour typed as hex, rgb() or hsl(), or as three bare RGB numbers.
 *
 * The page is titled "RGB to HEX Converter" but only accepted hex, so typing
 * an RGB value showed an error.
 */
export function parseColor(input: string): string | null {
  const hex = normalizeHex(input);
  if (hex) return hex;

  const match =
    /^(?:(rgb|hsl)a?\s*\()?\s*(\d+(?:\.\d+)?)(?:deg)?[\s,]+(\d+(?:\.\d+)?)(%?)[\s,]+(\d+(?:\.\d+)?)(%?)(?:\s*[,/]\s*[\d.]+%?)?\s*\)?$/i.exec(
      input.trim(),
    );
  if (!match) return null;
  const [, kind, a, b, bUnit, c, cUnit] = match;
  const [x, y, z] = [a, b, c].map(Number);
  if (kind?.toLowerCase() === "hsl") {
    return x <= 360 && y <= 100 && z <= 100 ? hslToHex({ h: x, s: y, l: z }) : null;
  }
  // Percentages in rgb() mean something else, so do not guess.
  if (bUnit || cUnit || [x, y, z].some((n) => n > 255)) return null;
  return rgbToHex({ r: x, g: y, b: z });
}

export const hexToHsl = (hex: string): Hsl | null => {
  const rgb = hexToRgb(hex);
  return rgb ? rgbToHsl(rgb) : null;
};

export const hslToHex = (hsl: Hsl): string => rgbToHex(hslToRgb(hsl));

/** CMYK, as used by print tooling. Values are percentages. */
export function rgbToCmyk({ r, g, b }: Rgb) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  return {
    c: Math.round(((1 - rn - k) / (1 - k)) * 100),
    m: Math.round(((1 - gn - k) / (1 - k)) * 100),
    y: Math.round(((1 - bn - k) / (1 - k)) * 100),
    k: Math.round(k * 100),
  };
}

// ── WCAG contrast ───────────────────────────────────────────────────────────

/**
 * sRGB -> linear. WCAG 2.x specifies the knee at 0.03928; sRGB itself uses
 * 0.04045. The difference is negligible, but quote the normative value.
 */
const linearize = (channel: number): number => {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};

export function relativeLuminance({ r, g, b }: Rgb): number {
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

/** WCAG contrast ratio, always >= 1, ordered so the lighter colour leads. */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

export interface WcagResult {
  ratio: number;
  aaNormal: boolean;
  aaLarge: boolean;
  aaaNormal: boolean;
  aaaLarge: boolean;
  uiComponent: boolean;
}

/** Large text is >=18.66px bold or >=24px. */
export function wcagCheck(foreground: Rgb, background: Rgb): WcagResult {
  const ratio = contrastRatio(foreground, background);
  return {
    ratio,
    aaNormal: ratio >= 4.5,
    aaLarge: ratio >= 3,
    aaaNormal: ratio >= 7,
    aaaLarge: ratio >= 4.5,
    uiComponent: ratio >= 3,
  };
}

// ── Palettes ────────────────────────────────────────────────────────────────

export type HarmonyName =
  | "complementary"
  | "analogous"
  | "triadic"
  | "split-complementary"
  | "tetradic"
  | "monochromatic";

/**
 * Build a palette from the chosen colour.
 *
 * The old generator ignored the user's colour entirely: it picked a fresh
 * random hue on each click and spaced five hues 72 degrees apart, which is a
 * maximally-contrasting pentad, not a harmony — and had nothing to do with
 * the colour the user had just selected.
 */
export function generateHarmony(baseHex: string, harmony: HarmonyName): string[] {
  const base = hexToHsl(baseHex);
  if (!base) return [];

  const exact = normalizeHex(baseHex)!;
  const at = (deltaH: number, dl = 0, ds = 0): string => {
    // Round-tripping through integer HSL shifts the colour slightly, so the
    // unmodified swatch returns the user's exact input rather than an
    // approximation of it.
    if (deltaH === 0 && dl === 0 && ds === 0) return exact;
    return hslToHex({
      h: (base.h + deltaH + 360) % 360,
      s: Math.max(0, Math.min(100, base.s + ds)),
      l: Math.max(0, Math.min(100, base.l + dl)),
    });
  };

  switch (harmony) {
    case "complementary":
      return [at(0), at(180), at(0, 20), at(180, 20), at(0, -20)];
    case "analogous":
      return [at(-60), at(-30), at(0), at(30), at(60)];
    case "triadic":
      return [at(0), at(120), at(240), at(0, 18), at(120, 18)];
    case "split-complementary":
      return [at(0), at(150), at(210), at(0, 18), at(0, -18)];
    case "tetradic":
      return [at(0), at(90), at(180), at(270), at(0, 20)];
    case "monochromatic":
      return [at(0, -30), at(0, -15), at(0), at(0, 15), at(0, 30)];
  }
}
