/**
 * Unit conversion tables and formatting.
 *
 * Factors are exact SI definitions, not rounded approximations. The previous
 * inline table used `mile: 1609.34`, which made the tool report 1 mile as
 * 5279.986877 feet — visibly wrong on the first conversion a user checks.
 */

export interface Unit {
  name: string;
  symbol: string;
  /** Multiplier to the category's base unit. */
  factor: number;
}

export type Category =
  | "length"
  | "weight"
  | "temperature"
  | "volume"
  | "area"
  | "speed"
  | "data"
  | "time";

export const UNITS: Record<Category, Record<string, Unit>> = {
  length: {
    meter: { name: "Meter", symbol: "m", factor: 1 },
    kilometer: { name: "Kilometer", symbol: "km", factor: 1000 },
    centimeter: { name: "Centimeter", symbol: "cm", factor: 0.01 },
    millimeter: { name: "Millimeter", symbol: "mm", factor: 0.001 },
    micrometer: { name: "Micrometer", symbol: "µm", factor: 1e-6 },
    // Exact by international agreement (1959).
    inch: { name: "Inch", symbol: "in", factor: 0.0254 },
    foot: { name: "Foot", symbol: "ft", factor: 0.3048 },
    yard: { name: "Yard", symbol: "yd", factor: 0.9144 },
    mile: { name: "Mile", symbol: "mi", factor: 1609.344 },
    nauticalMile: { name: "Nautical Mile", symbol: "nmi", factor: 1852 },
  },
  weight: {
    kilogram: { name: "Kilogram", symbol: "kg", factor: 1 },
    gram: { name: "Gram", symbol: "g", factor: 0.001 },
    milligram: { name: "Milligram", symbol: "mg", factor: 1e-6 },
    tonne: { name: "Tonne", symbol: "t", factor: 1000 },
    // Exact: 1 lb = 0.45359237 kg; 1 oz = 1/16 lb; 1 st = 14 lb.
    pound: { name: "Pound", symbol: "lb", factor: 0.45359237 },
    ounce: { name: "Ounce", symbol: "oz", factor: 0.45359237 / 16 },
    stone: { name: "Stone", symbol: "st", factor: 0.45359237 * 14 },
  },
  temperature: {
    // Temperature is affine, not multiplicative; `factor` is unused here and
    // conversion goes through convertTemperature instead.
    celsius: { name: "Celsius", symbol: "°C", factor: 1 },
    fahrenheit: { name: "Fahrenheit", symbol: "°F", factor: 1 },
    kelvin: { name: "Kelvin", symbol: "K", factor: 1 },
  },
  volume: {
    liter: { name: "Liter", symbol: "L", factor: 1 },
    milliliter: { name: "Milliliter", symbol: "mL", factor: 0.001 },
    cubicMeter: { name: "Cubic Meter", symbol: "m³", factor: 1000 },
    gallonUS: { name: "Gallon (US)", symbol: "gal", factor: 3.785411784 },
    quartUS: { name: "Quart (US)", symbol: "qt", factor: 0.946352946 },
    pintUS: { name: "Pint (US)", symbol: "pt", factor: 0.473176473 },
    cupUS: { name: "Cup (US)", symbol: "cup", factor: 0.2365882365 },
    fluidOunceUS: { name: "Fluid Ounce (US)", symbol: "fl oz", factor: 0.0295735295625 },
    gallonUK: { name: "Gallon (Imperial)", symbol: "gal", factor: 4.54609 },
  },
  area: {
    squareMeter: { name: "Square Meter", symbol: "m²", factor: 1 },
    squareKilometer: { name: "Square Kilometer", symbol: "km²", factor: 1e6 },
    squareCentimeter: { name: "Square Centimeter", symbol: "cm²", factor: 1e-4 },
    squareFoot: { name: "Square Foot", symbol: "ft²", factor: 0.09290304 },
    squareInch: { name: "Square Inch", symbol: "in²", factor: 0.00064516 },
    squareYard: { name: "Square Yard", symbol: "yd²", factor: 0.83612736 },
    acre: { name: "Acre", symbol: "ac", factor: 4046.8564224 },
    hectare: { name: "Hectare", symbol: "ha", factor: 10000 },
  },
  speed: {
    meterPerSecond: { name: "Meter/second", symbol: "m/s", factor: 1 },
    kilometerPerHour: { name: "Kilometer/hour", symbol: "km/h", factor: 1 / 3.6 },
    milePerHour: { name: "Mile/hour", symbol: "mph", factor: 1609.344 / 3600 },
    knot: { name: "Knot", symbol: "kn", factor: 1852 / 3600 },
    footPerSecond: { name: "Foot/second", symbol: "ft/s", factor: 0.3048 },
  },
  data: {
    // Decimal (SI) and binary (IEC) units kept distinct and labelled.
    byte: { name: "Byte", symbol: "B", factor: 1 },
    kilobyte: { name: "Kilobyte", symbol: "kB", factor: 1e3 },
    megabyte: { name: "Megabyte", symbol: "MB", factor: 1e6 },
    gigabyte: { name: "Gigabyte", symbol: "GB", factor: 1e9 },
    terabyte: { name: "Terabyte", symbol: "TB", factor: 1e12 },
    kibibyte: { name: "Kibibyte", symbol: "KiB", factor: 1024 },
    mebibyte: { name: "Mebibyte", symbol: "MiB", factor: 1024 ** 2 },
    gibibyte: { name: "Gibibyte", symbol: "GiB", factor: 1024 ** 3 },
    tebibyte: { name: "Tebibyte", symbol: "TiB", factor: 1024 ** 4 },
  },
  time: {
    second: { name: "Second", symbol: "s", factor: 1 },
    millisecond: { name: "Millisecond", symbol: "ms", factor: 0.001 },
    minute: { name: "Minute", symbol: "min", factor: 60 },
    hour: { name: "Hour", symbol: "h", factor: 3600 },
    day: { name: "Day", symbol: "d", factor: 86400 },
    week: { name: "Week", symbol: "wk", factor: 604800 },
    // Julian year, the convention for unit conversion.
    year: { name: "Year", symbol: "yr", factor: 31557600 },
  },
};

export const ABSOLUTE_ZERO_C = -273.15;

/** Convert via Celsius. Returns null if either unit is not a temperature. */
export function convertTemperature(
  value: number,
  from: string,
  to: string,
): number | null {
  let celsius: number;
  if (from === "celsius") celsius = value;
  else if (from === "fahrenheit") celsius = ((value - 32) * 5) / 9;
  else if (from === "kelvin") celsius = value - 273.15;
  else return null;

  if (to === "celsius") return celsius;
  if (to === "fahrenheit") return (celsius * 9) / 5 + 32;
  if (to === "kelvin") return celsius + 273.15;
  return null;
}

/**
 * Convert between two units of a category.
 *
 * Returns null rather than a plausible-looking number when either unit is not
 * in the category. The previous code fell back to a factor of 1, which turned
 * an impossible state into confidently wrong output.
 */
export function convert(
  value: number,
  category: Category,
  from: string,
  to: string,
): number | null {
  if (!Number.isFinite(value)) return null;

  if (category === "temperature") return convertTemperature(value, from, to);

  const units = UNITS[category];
  const f = units?.[from];
  const t = units?.[to];
  if (!f || !t) return null;

  return (value * f.factor) / t.factor;
}

/** True if the value is physically impossible for its unit. */
export function isBelowAbsoluteZero(value: number, unit: string): boolean {
  const c = convertTemperature(value, unit, "celsius");
  return c !== null && c < ABSOLUTE_ZERO_C - 1e-9;
}

/**
 * Format a result with significant figures rather than fixed decimals.
 *
 * Fixed 6-decimal formatting destroyed both ends of the range: 1 mm in miles
 * displayed as "0.000001" (61% high) and 0.1 mm as "0.000000" (reported as
 * zero), while values at 1e21 silently switched to exponential anyway.
 */
export function formatResult(n: number | null): string {
  if (n === null || !Number.isFinite(n)) return "";
  if (n === 0) return "0";

  const abs = Math.abs(n);
  if (abs < 1e-4 || abs >= 1e12) return n.toExponential(6);

  // toPrecision then Number() drops trailing zeros: 0.001 not 0.001000.
  return String(Number(n.toPrecision(10)));
}
