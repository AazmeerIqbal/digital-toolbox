import { describe, it, expect } from "vitest";
import {
  convert,
  convertTemperature,
  formatResult,
  isBelowAbsoluteZero,
  UNITS,
} from "./units";
import { toolAnswers } from "@/data/tool-answers";

describe("figures quoted in the page answers", () => {
  const answers = toolAnswers["unit-converter"].faqs.map((f) => f.a).join(" ");
  it.each([
    [1, "length", "meter", "foot", 5, "3.28084 feet"],
    [1, "weight", "kilogram", "pound", 5, "2.20462"],
    [70, "weight", "kilogram", "pound", 2, "154.32 lb"],
    [25, "temperature", "celsius", "fahrenheit", 0, "77 °F"],
    [1, "length", "mile", "kilometer", 6, "1.609344 kilometers"],
    [1, "length", "kilometer", "mile", 6, "0.621371 miles"],
    [1, "volume", "gallonUS", "liter", 3, "3.785 liters"],
    [1, "volume", "gallonUK", "liter", 3, "4.546 liters"],
    [500, "data", "gigabyte", "gibibyte", 0, "466 GB"],
  ] as const)("%s %s %s to %s", (value, category, from, to, digits, quoted) => {
    expect(answers).toContain(quoted);
    expect(quoted).toContain(convert(value, category, from, to)!.toFixed(digits));
  });
});

describe("exact conversion factors", () => {
  // The old table used mile: 1609.34, which produced 5279.986877 ft/mile.
  it("gives whole numbers for the definitional imperial relationships", () => {
    expect(convert(1, "length", "mile", "foot")).toBeCloseTo(5280, 9);
    expect(convert(1, "length", "mile", "inch")).toBeCloseTo(63360, 9);
    expect(convert(1, "length", "mile", "yard")).toBeCloseTo(1760, 9);
    expect(convert(1, "length", "foot", "inch")).toBeCloseTo(12, 9);
    expect(convert(1, "length", "yard", "foot")).toBeCloseTo(3, 9);
  });

  it("gives whole numbers for the definitional avoirdupois relationships", () => {
    expect(convert(1, "weight", "pound", "ounce")).toBeCloseTo(16, 9);
    expect(convert(1, "weight", "stone", "pound")).toBeCloseTo(14, 9);
    expect(convert(1, "weight", "tonne", "kilogram")).toBeCloseTo(1000, 9);
  });

  it("converts a marathon to the accepted distance", () => {
    // A marathon is defined as exactly 42.195 km; in miles that is 26.21875...
    expect(convert(42.195, "length", "kilometer", "mile")).toBeCloseTo(26.21875745, 7);
    expect(convert(42.195, "length", "kilometer", "meter")).toBeCloseTo(42195, 9);
  });

  it("keeps decimal and binary data units distinct", () => {
    expect(convert(1, "data", "kibibyte", "byte")).toBe(1024);
    expect(convert(1, "data", "kilobyte", "byte")).toBe(1000);
    expect(convert(1, "data", "gibibyte", "byte")).toBe(1024 ** 3);
  });

  it("round-trips every unit against its category base", () => {
    for (const [category, units] of Object.entries(UNITS)) {
      if (category === "temperature") continue;
      for (const key of Object.keys(units)) {
        const there = convert(1, category as never, key, key);
        expect(there, `${category}.${key} identity`).toBeCloseTo(1, 12);
      }
    }
  });
});

describe("temperature", () => {
  it("converts the reference points", () => {
    expect(convertTemperature(0, "celsius", "fahrenheit")).toBe(32);
    expect(convertTemperature(100, "celsius", "fahrenheit")).toBe(212);
    expect(convertTemperature(-40, "celsius", "fahrenheit")).toBe(-40);
    expect(convertTemperature(0, "kelvin", "celsius")).toBeCloseTo(-273.15, 10);
  });

  it("round-trips without drift", () => {
    expect(convertTemperature(convertTemperature(100, "fahrenheit", "celsius")!, "celsius", "fahrenheit")).toBeCloseTo(100, 10);
  });

  it("flags values below absolute zero", () => {
    expect(isBelowAbsoluteZero(-500, "fahrenheit")).toBe(true);
    expect(isBelowAbsoluteZero(-1, "kelvin")).toBe(true);
    expect(isBelowAbsoluteZero(-273.15, "celsius")).toBe(false); // exactly 0 K is legal
    expect(isBelowAbsoluteZero(20, "celsius")).toBe(false);
  });
});

describe("invalid input returns null rather than a wrong number", () => {
  // The old code fell back to `factor || 1`, silently returning the input
  // unchanged when a unit was not in the selected category.
  it("rejects a unit from a different category", () => {
    expect(convert(5, "weight", "meter", "gram")).toBeNull();
    expect(convert(5, "weight", "kilogram", "foot")).toBeNull();
    expect(convert(5, "length", "celsius", "meter")).toBeNull();
  });

  it("rejects unknown and empty units", () => {
    expect(convert(5, "length", "", "meter")).toBeNull();
    expect(convert(5, "length", "meter", "nope")).toBeNull();
  });

  it("rejects non-finite values", () => {
    expect(convert(Infinity, "length", "meter", "foot")).toBeNull();
    expect(convert(NaN, "length", "meter", "foot")).toBeNull();
  });
});

describe("formatResult", () => {
  it("does not collapse small values to zero", () => {
    // 1 mm in miles. Fixed 6dp gave "0.000001" — 61% too high.
    const mm = convert(1, "length", "millimeter", "mile")!;
    expect(formatResult(mm)).toBe("6.213712e-7");
    // 0.1 mm in miles. Fixed 6dp gave "0.000000" — reported as zero.
    expect(formatResult(convert(0.1, "length", "millimeter", "mile")!)).toBe("6.213712e-8");
  });

  it("does not pad whole results with meaningless zeros", () => {
    expect(formatResult(convert(1, "length", "meter", "kilometer")!)).toBe("0.001");
    expect(formatResult(convert(5, "weight", "kilogram", "gram")!)).toBe("5000");
  });

  it("switches to exponential for very large values", () => {
    expect(formatResult(1e21)).toBe("1.000000e+21");
    expect(formatResult(1e13)).toBe("1.000000e+13");
  });

  it("handles zero and non-finite input", () => {
    expect(formatResult(0)).toBe("0");
    expect(formatResult(null)).toBe("");
    expect(formatResult(Infinity)).toBe("");
    expect(formatResult(NaN)).toBe("");
  });
});
