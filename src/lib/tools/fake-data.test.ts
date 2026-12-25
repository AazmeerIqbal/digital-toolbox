import { describe, expect, it, vi } from "vitest";
import { generateFakeData, readSeed } from "./fake-data";

describe("generateFakeData", () => {
  it("never produces an address or number that could reach someone", () => {
    for (const type of ["person", "contact"] as const) {
      for (const row of JSON.parse(generateFakeData(type, 100, 7))) {
        expect(row.email).toMatch(/^[^@\s]+@example\.(com|net|org)$/);
        expect(row.phone).toMatch(/^\([2-9]\d\d\) 555-01\d\d$/);
        if (type === "contact") expect(row.website).toMatch(/^https:\/\/[a-z0-9]+\.example\.com$/);
      }
    }
  });

  it("matches the email to the name and keeps US addresses in the US", () => {
    const rows = JSON.parse(generateFakeData("person", 50, 3));
    const related = rows.filter((r: { email: string; firstName: string; lastName: string }) =>
      [r.firstName, r.lastName].some((n) => r.email.includes(n.toLowerCase().replace(/[^a-z]/g, ""))),
    );
    expect(related).toHaveLength(50);
    expect(new Set(rows.map((r: { address: { country: string } }) => r.address.country))).toEqual(
      new Set(["United States"]),
    );
  });

  it("gives the same data for the same seed, on a different day too", () => {
    vi.useFakeTimers({ now: new Date("2026-03-01") });
    const before = (["person", "json"] as const).map((t) => generateFakeData(t, 5, 42));
    vi.setSystemTime(new Date("2027-09-01"));
    const after = (["person", "json"] as const).map((t) => generateFakeData(t, 5, 42));
    vi.useRealTimers();
    expect(after).toEqual(before);
    expect(generateFakeData("person", 5, 43)).not.toBe(before[0]);
  });
});

describe("readSeed", () => {
  it("accepts whole numbers, picks one for a blank and rejects the rest", () => {
    expect(readSeed(" 42 ")).toBe(42);
    expect(readSeed("")).toBeTypeOf("number");
    for (const bad of ["abc", "1.5", "-3", "12345678901"]) expect(readSeed(bad)).toBeNull();
  });
});
