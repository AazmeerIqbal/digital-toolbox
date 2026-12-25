import { describe, expect, it } from "vitest";
import { createListNumberer, formatNumber, levelsForEveryList } from "./docx-pages";

describe("formatNumber", () => {
  it("matches Word's number formats", () => {
    expect([1, 26, 27, 28].map((n) => formatNumber(n, "lowerLetter"))).toEqual(["a", "z", "aa", "bb"]);
    expect([4, 9, 14, 1999].map((n) => formatNumber(n, "upperRoman"))).toEqual(["IV", "IX", "XIV", "MCMXCIX"]);
    expect(formatNumber(3, "decimalZero")).toBe("03");
  });
});

describe("createListNumberer", () => {
  const levels = [
    { id: "1", level: 0, start: 1, levelText: "%1.", format: "decimal" },
    { id: "1", level: 1, start: 1, levelText: "%1.%2)", format: "lowerLetter" },
    { id: "2", level: 0, start: 5, levelText: "%1", format: "decimal" },
    { id: "3", level: 0, start: 1, levelText: "\uF0B7", format: "bullet" },
  ];

  it("counts on, and restarts a sub-list under each new item", () => {
    const next = createListNumberer(levels);
    const seen = [0, 1, 1, 0, 1, 0].map((l) => next("1", l));
    expect(seen).toEqual(["1.", "1.a)", "1.b)", "2.", "2.a)", "3."]);
  });

  it("keeps lists apart, honours the start number and draws bullets", () => {
    const next = createListNumberer(levels);
    expect([next("2", 0), next("1", 0), next("2", 0), next("3", 0)]).toEqual(["5", "1.", "6", "•"]);
    expect(next("0", 0)).toBeNull();
  });

  it("numbers every list when Word reuses a definition to restart one", () => {
    const next = createListNumberer(
      levelsForEveryList({
        // docx-preview only reports the last list, 9.
        domNumberings: [{ id: "9", level: 0, start: 1, levelText: "%1.", format: "decimal" }],
        numberings: [
          { id: "7", abstractId: "0" },
          { id: "8", abstractId: "0" },
          { id: "9", abstractId: "0", overrides: [{ level: 0, start: 1 }] },
        ],
      }),
    );
    const seen = ["7", "7", "8", "9", "9"].map((id) => next(id, 0));
    expect(seen).toEqual(["1.", "2.", "3.", "1.", "2."]);
  });
});
