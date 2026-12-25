import { describe, it, expect } from "vitest";
import {
  anniversaryIn,
  calculateAge,
  calendarDaysBetween,
  parseLocalDate,
  todayInputValue,
} from "./age";

describe("parseLocalDate", () => {
  // The headline bug: `new Date("2000-01-01")` is UTC midnight, which is
  // 1999-12-31 19:00 in New York, so every local read was a day early.
  it("parses as local midnight, not UTC", () => {
    const d = parseLocalDate("2000-01-01")!;
    expect(d.getFullYear()).toBe(2000);
    expect(d.getMonth()).toBe(0);
    expect(d.getDate()).toBe(1);
    expect(d.getHours()).toBe(0);
  });

  it("reports the correct weekday", () => {
    // 1 January 2000 was a Saturday. The UTC-parsed version said Friday.
    expect(calculateAge(parseLocalDate("2000-01-01")!, new Date(2026, 0, 1))!.weekday)
      .toBe("Saturday");
  });

  it("rejects malformed and impossible dates", () => {
    expect(parseLocalDate("")).toBeNull();
    expect(parseLocalDate("not-a-date")).toBeNull();
    expect(parseLocalDate("2023-02-30")).toBeNull(); // would roll to 2 March
    expect(parseLocalDate("2023-13-01")).toBeNull();
    expect(parseLocalDate("2023-2-1")).toBeNull(); // unpadded is not the input format
  });

  it("accepts a real leap day", () => {
    expect(parseLocalDate("2024-02-29")).not.toBeNull();
    expect(parseLocalDate("2023-02-29")).toBeNull(); // 2023 is not a leap year
  });
});

describe("calculateAge", () => {
  it("computes a straightforward age", () => {
    const age = calculateAge(new Date(1990, 5, 15), new Date(2026, 5, 20))!;
    expect(age).toMatchObject({ years: 36, months: 0, days: 5 });
  });

  it("counts the days left after a short month", () => {
    // Every one of these used to read 1 month 0 days.
    expect(calculateAge(new Date(2000, 0, 31), new Date(2026, 2, 1))).toMatchObject({ years: 26, months: 1, days: 1 });
    expect(calculateAge(new Date(2000, 0, 30), new Date(2026, 2, 1))).toMatchObject({ years: 26, months: 1, days: 1 });
    expect(calculateAge(new Date(2000, 11, 31), new Date(2026, 1, 28))).toMatchObject({ years: 25, months: 2, days: 0 });
  });

  it("turns a leap-day birthday over on the day it calls the birthday", () => {
    const age = calculateAge(new Date(2004, 1, 29), new Date(2026, 1, 28))!;
    expect(age).toMatchObject({ years: 22, months: 0, days: 0, isBirthdayToday: true });
    expect(calculateAge(new Date(2004, 1, 29), new Date(2028, 1, 28))).toMatchObject({ years: 23, months: 11 });
  });

  it("never reports negative days", () => {
    // 31 Jan viewed on 1 Mar used to render "36 Years 1 Months -2 Days".
    for (const birthDay of [29, 30, 31]) {
      for (const month of [0, 2, 4, 6, 7, 9, 11]) {
        const birth = new Date(1990, month, birthDay);
        if (birth.getDate() !== birthDay) continue;
        for (let d = 1; d <= 28; d++) {
          for (const m of [1, 2, 3]) {
            const age = calculateAge(birth, new Date(2026, m, d));
            if (!age) continue;
            expect(age.days, `${birthDay}/${month} seen on ${d}/${m}`).toBeGreaterThanOrEqual(0);
            expect(age.months).toBeGreaterThanOrEqual(0);
            expect(age.years).toBeGreaterThanOrEqual(0);
          }
        }
      }
    }
  });

  it("is monotonic across a short-month boundary", () => {
    const birth = new Date(1990, 0, 31);
    const feb28 = calculateAge(birth, new Date(2026, 1, 28))!;
    const mar01 = calculateAge(birth, new Date(2026, 2, 1))!;
    // Total days must only ever increase as time moves forward.
    expect(mar01.totalDays).toBeGreaterThan(feb28.totalDays);
  });

  it("returns null for a future birth date", () => {
    expect(calculateAge(new Date(2030, 4, 5), new Date(2026, 0, 1))).toBeNull();
  });

  it("reports zero age on the day of birth", () => {
    const today = new Date(2026, 11, 24);
    const age = calculateAge(today, today)!;
    expect(age).toMatchObject({ years: 0, months: 0, days: 0, totalDays: 0 });
    expect(age.isBirthdayToday).toBe(true);
    expect(age.daysToNextBirthday).toBe(0);
  });

  it("handles the birthday boundary", () => {
    const birth = new Date(1990, 5, 15);
    expect(calculateAge(birth, new Date(2026, 5, 14))!.years).toBe(35); // day before
    expect(calculateAge(birth, new Date(2026, 5, 15))!.years).toBe(36); // on the day
  });

  it("counts to the next birthday across a year boundary", () => {
    const birth = new Date(1990, 0, 1);
    const age = calculateAge(birth, new Date(2026, 11, 24))!;
    expect(age.daysToNextBirthday).toBe(8); // 24 Dec -> 1 Jan
    expect(age.nextBirthday.getFullYear()).toBe(2027);
  });
});

describe("leap-day birthdays", () => {
  it("resolves 29 Feb to 28 Feb in a non-leap year", () => {
    const birth = new Date(2024, 1, 29);
    expect(anniversaryIn(birth, 2027)).toEqual(new Date(2027, 1, 28));
  });

  it("keeps 29 Feb in a leap year", () => {
    const birth = new Date(2024, 1, 29);
    expect(anniversaryIn(birth, 2028)).toEqual(new Date(2028, 1, 29));
  });

  it("does not roll a leap-day anniversary into March", () => {
    // The old code built `new Date(year, 1, 29)`, which normalised to 1 March
    // in a non-leap year and then kept that date when incrementing the year.
    const birth = new Date(2024, 1, 29);
    const age = calculateAge(birth, new Date(2027, 2, 5))!;
    expect(age.nextBirthday.getMonth()).toBe(1); // February, not March
    expect(age.nextBirthday).toEqual(new Date(2028, 1, 29));
  });
});

describe("calendarDaysBetween", () => {
  it("counts whole days regardless of DST", () => {
    // Spans the European DST transition in March.
    expect(calendarDaysBetween(new Date(2026, 2, 1), new Date(2026, 5, 1))).toBe(92);
    expect(calendarDaysBetween(new Date(2026, 0, 1), new Date(2026, 0, 1))).toBe(0);
    expect(calendarDaysBetween(new Date(2024, 0, 1), new Date(2025, 0, 1))).toBe(366);
    expect(calendarDaysBetween(new Date(2023, 0, 1), new Date(2024, 0, 1))).toBe(365);
  });
});

describe("todayInputValue", () => {
  it("formats the LOCAL date, so the max bound matches the picker", () => {
    expect(todayInputValue(new Date(2026, 0, 5))).toBe("2026-01-05");
    expect(todayInputValue(new Date(2026, 11, 31))).toBe("2026-12-31");
  });
});
