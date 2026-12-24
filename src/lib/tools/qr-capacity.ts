/**
 * QR payload capacity checks.
 *
 * qrcode.react throws a RangeError from inside its render when the payload
 * does not fit. A throw during render unmounts the React root, so an
 * over-long payload used to blank the entire site. Validating up front lets
 * the tool explain the problem instead.
 *
 * Figures are the version-40 maxima from ISO/IEC 18004, per encoding mode and
 * error-correction level.
 */

export type EccLevel = "L" | "M" | "Q" | "H";

const CAPACITY: Record<"numeric" | "alphanumeric" | "byte", Record<EccLevel, number>> = {
  numeric: { L: 7089, M: 5596, Q: 3993, H: 3057 },
  alphanumeric: { L: 4296, M: 3391, Q: 2420, H: 1852 },
  byte: { L: 2953, M: 2331, Q: 1663, H: 1273 },
};

/** The 45-character alphanumeric set QR defines; note it is uppercase only. */
const ALNUM = /^[0-9A-Z $%*+\-./:]*$/;

export type QrMode = "numeric" | "alphanumeric" | "byte";

/** The most compact mode that can represent `text`, matching the encoder. */
export function qrMode(text: string): QrMode {
  if (/^[0-9]*$/.test(text)) return "numeric";
  if (ALNUM.test(text)) return "alphanumeric";
  return "byte";
}

/** Units the chosen mode counts: digits, characters, or UTF-8 bytes. */
export function qrLength(text: string, mode: QrMode = qrMode(text)): number {
  return mode === "byte" ? new TextEncoder().encode(text).length : text.length;
}

export function qrCapacity(mode: QrMode, level: EccLevel): number {
  return CAPACITY[mode][level];
}

export interface QrFit {
  fits: boolean;
  mode: QrMode;
  used: number;
  max: number;
}

/** Whether `text` fits in a QR code at `level`. */
export function checkQrFit(text: string, level: EccLevel): QrFit {
  const mode = qrMode(text);
  const used = qrLength(text, mode);
  const max = qrCapacity(mode, level);
  return { fits: used <= max, mode, used, max };
}
