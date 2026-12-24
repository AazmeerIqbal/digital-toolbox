/**
 * Image pipeline helpers.
 */

/**
 * Largest canvas area we will allocate.
 *
 * iOS Safari caps a canvas at roughly 16.7 megapixels on devices with under
 * 4GB of RAM. Past that, getContext("2d") hands back a canvas that silently
 * rasterises to blank — so a 5000x4000 photo produced an all-white JPEG that
 * was presented as a successful compression.
 */
export const MAX_CANVAS_PIXELS = 16_000_000;

/**
 * Scale dimensions down to fit within the canvas budget, preserving aspect.
 * Returns the input unchanged when it already fits.
 */
export function fitWithinCanvasBudget(
  width: number,
  height: number,
  maxPixels: number = MAX_CANVAS_PIXELS,
): { width: number; height: number; scaled: boolean } {
  if (width <= 0 || height <= 0) return { width: 0, height: 0, scaled: false };
  const pixels = width * height;
  if (pixels <= maxPixels) return { width, height, scaled: false };

  const ratio = Math.sqrt(maxPixels / pixels);
  return {
    width: Math.max(1, Math.floor(width * ratio)),
    height: Math.max(1, Math.floor(height * ratio)),
    scaled: true,
  };
}

/**
 * Whether any pixel is not fully opaque.
 *
 * Scans every pixel with an early exit. The previous implementation stepped
 * `i += 32`, i.e. checked the alpha of only every 8th pixel, so a logo with a
 * one-pixel transparent outline was reported opaque and then flattened onto
 * white as a JPEG — destroying the transparency irreversibly.
 */
export function hasTransparency(data: Uint8ClampedArray): boolean {
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 255) return true;
  }
  return false;
}

/**
 * Scale to fit inside a bounding box without distorting or upscaling.
 */
export function fitWithin(
  width: number,
  height: number,
  maxWidth: number,
  maxHeight: number,
): { width: number; height: number } {
  if (width <= 0 || height <= 0) return { width: 0, height: 0 };
  const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
  return { width: width * ratio, height: height * ratio };
}

/**
 * Scale to fill a box, allowing upscaling — used for page layout where the
 * target is a physical page size rather than a pixel budget.
 */
export function scaleToFit(
  width: number,
  height: number,
  maxWidth: number,
  maxHeight: number,
): { width: number; height: number } {
  if (width <= 0 || height <= 0) return { width: 0, height: 0 };
  const ratio = Math.min(maxWidth / width, maxHeight / height);
  return { width: width * ratio, height: height * ratio };
}

/** CSS pixels per millimetre at the conventional 96dpi. */
export const PX_PER_MM = 96 / 25.4;

/** Convert a pixel dimension to millimetres for PDF placement. */
export function pxToMm(px: number): number {
  return px / PX_PER_MM;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB", "PB"];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** i).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}
