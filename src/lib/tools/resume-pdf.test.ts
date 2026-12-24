import { describe, it, expect } from "vitest";
import { dateRange, hasAnyValue } from "./resume-pdf";

describe("dateRange", () => {
  it("joins both parts", () => {
    expect(dateRange("2020", "2024")).toBe("2020 – 2024");
  });

  it("renders Present for a current role", () => {
    expect(dateRange("Jan 2022", "", true)).toBe("Jan 2022 – Present");
  });

  it("does not leave a dangling separator", () => {
    // The templates rendered "2020 – " and " – 2024".
    expect(dateRange("2020", "")).toBe("2020");
    expect(dateRange("", "2024")).toBe("2024");
    expect(dateRange("", "")).toBe("");
  });

  it("ignores whitespace-only values", () => {
    expect(dateRange("  ", "2024")).toBe("2024");
  });
});

describe("hasAnyValue", () => {
  it("keeps an entry with any populated field", () => {
    // The templates filtered on company||position, so a freelancer who
    // filled in only a location and description had the whole block
    // silently dropped from both the preview and the PDF.
    expect(hasAnyValue({ company: "", position: "", location: "Remote", description: "Work" })).toBe(true);
    expect(hasAnyValue({ name: "", description: "A project" })).toBe(true);
  });

  it("drops a completely empty entry", () => {
    expect(hasAnyValue({ company: "", position: "", location: "", description: "" })).toBe(false);
    expect(hasAnyValue({ a: "   " })).toBe(false);
  });
});
