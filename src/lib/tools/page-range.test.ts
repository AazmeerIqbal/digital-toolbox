import { describe, it, expect } from "vitest";
import { describePages, parsePageRange } from "./page-range";

describe("parsePageRange", () => {
  it("parses a single page and a simple range", () => {
    expect(parsePageRange("1", 10).indices).toEqual([0]);
    expect(parsePageRange("1-3", 10).indices).toEqual([0, 1, 2]);
  });

  it("parses a mixed expression", () => {
    expect(parsePageRange("1-3, 5, 9-10", 10).indices).toEqual([0, 1, 2, 4, 8, 9]);
  });

  it("treats an empty expression as every page", () => {
    expect(parsePageRange("", 3).indices).toEqual([0, 1, 2]);
    expect(parsePageRange("   ", 3).indices).toEqual([0, 1, 2]);
  });

  it("handles open-ended ranges, which used to yield nothing", () => {
    // "5-" produced NaN as the end, so the loop never ran.
    expect(parsePageRange("3-", 5).indices).toEqual([2, 3, 4]);
    expect(parsePageRange("-3", 5).indices).toEqual([0, 1, 2]);
  });

  it("deduplicates overlapping ranges", () => {
    // "1,1,1" used to produce three identical downloads named page-1.pdf.
    expect(parsePageRange("1,1,1", 5).indices).toEqual([0]);
    expect(parsePageRange("1-3,2-4", 5).indices).toEqual([0, 1, 2, 3]);
  });

  it("clamps a range that overruns the document", () => {
    const r = parsePageRange("1-99", 3);
    expect(r.indices).toEqual([0, 1, 2]);
    expect(r.invalid).toEqual([]);
  });

  it("reports fragments it cannot use instead of dropping them silently", () => {
    expect(parsePageRange("abc", 5).invalid).toEqual(["abc"]);
    expect(parsePageRange("3-1", 5).invalid).toEqual(["3-1"]); // reversed
    expect(parsePageRange("999", 3).invalid).toEqual(["999"]); // out of range
    expect(parsePageRange("0", 5).invalid).toEqual(["0"]); // pages are 1-based
  });

  it("keeps the valid parts while reporting the invalid ones", () => {
    // Previously this returned pages 1-3 and a success toast, with no hint
    // that half the request was impossible.
    const r = parsePageRange("1-3, 9-12", 5);
    expect(r.indices).toEqual([0, 1, 2]);
    expect(r.invalid).toEqual(["9-12"]);
  });

  it("ignores stray separators and whitespace", () => {
    expect(parsePageRange(" 1 , , 3 ", 5).indices).toEqual([0, 2]);
  });

  it("returns nothing for a zero-page document", () => {
    expect(parsePageRange("", 0).indices).toEqual([]);
  });
});

describe("describePages", () => {
  it("collapses consecutive pages into ranges", () => {
    expect(describePages([0, 1, 2, 4, 8, 9])).toBe("1-3, 5, 9-10");
    expect(describePages([0])).toBe("1");
    expect(describePages([])).toBe("none");
  });
});
