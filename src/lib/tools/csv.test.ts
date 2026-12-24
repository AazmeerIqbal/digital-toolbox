import { describe, it, expect } from "vitest";
import { csvCell, flattenRow, toCsv } from "./csv";

describe("csvCell — formula injection", () => {
  it("neutralises every formula-trigger prefix", () => {
    // Excel/Sheets/LibreOffice evaluate these on open.
    for (const payload of [
      "=1+1",
      "=cmd|'/c calc'!A0",
      "+1+1",
      "-1+1",
      "@SUM(1,1)",
      "\tmalicious",
      "\rmalicious",
    ]) {
      const out = csvCell(payload);
      expect(out.replace(/^"/, "").startsWith("'"), payload).toBe(true);
    }
  });

  it("leaves ordinary values alone", () => {
    expect(csvCell("Azmeer")).toBe("Azmeer");
    expect(csvCell(42)).toBe("42");
    expect(csvCell(true)).toBe("true");
  });

  it("does not mangle a negative number into a formula escape it already had", () => {
    // A leading "-" is genuinely ambiguous; we prefer safety and prefix it.
    expect(csvCell(-5)).toBe("'-5");
  });
});

describe("csvCell — RFC 4180 quoting", () => {
  it("quotes and doubles embedded quotes", () => {
    expect(csvCell('He said "hi"')).toBe('"He said ""hi"""');
  });

  it("quotes values containing commas or newlines", () => {
    expect(csvCell("a,b")).toBe('"a,b"');
    expect(csvCell("line1\nline2")).toBe('"line1\nline2"');
  });

  it("renders null and undefined as empty", () => {
    expect(csvCell(null)).toBe("");
    expect(csvCell(undefined)).toBe("");
  });
});

describe("flattenRow", () => {
  it("flattens nested objects to dotted keys", () => {
    expect(flattenRow({ a: 1, b: { c: 2, d: { e: 3 } } })).toEqual({
      a: 1,
      "b.c": 2,
      "b.d.e": 3,
    });
  });

  it("leaves arrays intact for JSON serialisation", () => {
    expect(flattenRow({ tags: ["x", "y"] })).toEqual({ tags: ["x", "y"] });
  });
});

describe("toCsv", () => {
  it("emits a header, CRLF endings and a BOM", () => {
    const csv = toCsv([{ name: "Ann", age: 30 }]);
    expect(csv.startsWith("﻿")).toBe(true);
    expect(csv).toContain("name,age\r\nAnn,30");
  });

  it("uses the union of keys so a missing field does not shift columns", () => {
    const csv = toCsv([{ a: 1 }, { b: 2 }], false);
    expect(csv.split("\r\n")[0]).toBe("a,b");
    expect(csv.split("\r\n")[1]).toBe("1,");
    expect(csv.split("\r\n")[2]).toBe(",2");
  });

  it("flattens nested data into dotted columns", () => {
    const csv = toCsv([{ id: 1, address: { city: "Lahore" } }], false);
    expect(csv.split("\r\n")[0]).toBe("id,address.city");
  });

  it("returns empty for no rows", () => {
    expect(toCsv([])).toBe("");
  });
});
