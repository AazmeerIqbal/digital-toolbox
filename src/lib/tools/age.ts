/**
 * Age arithmetic.
 *
 * The previous inline implementation had two correctness bugs:
 *   - `new Date("2000-01-01")` parses as UTC midnight per ECMA-262, but every
 *     read used local accessors. At any negative UTC offset that is the
 *     previous day, so the whole of the Americas saw the wrong weekday, the
 *     wrong zodiac sign across boundaries, and an off-by-one next birthday.
 *   - The month borrow added the length of the month preceding *today*, with
 *     no clamp, so a 31st-of-the-month birth date could display negative days
 *     (e.g. "36 Years 1 Months -2 Days").
 */

export interface Age {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  nextBirthday: Date;
  daysToNextBirthday: number;
  isBirthdayToday: boolean;
  weekday: string;
}

const WEEKDAYS = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];

/**
 * Parse a yyyy-mm-dd value from <input type="date"> as a LOCAL date.
 *
 * Passing the string to `new Date()` would parse it as UTC and shift the day
 * for most of the world.
 */
export function parseLocalDate(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(y, mo - 1, d);
  // Reject values the calendar rolled over, e.g. 2023-02-30.
  if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d) {
    return null;
  }
  return date;
}

/** Midnight local time, so day arithmetic is not skewed by the current time. */
export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Days in a given month, accounting for leap years. */
export function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/**
 * The anniversary of `birth` in `year`, clamped to the month's length.
 *
 * A 29 February birth date resolves to 28 February in a non-leap year, which
 * is the usual convention, rather than silently rolling into 1 March.
 */
export function anniversaryIn(birth: Date, year: number): Date {
  const month = birth.getMonth();
  const day = Math.min(birth.getDate(), daysInMonth(year, month));
  return new Date(year, month, day);
}

/** Whole calendar days between two dates, immune to DST shifts. */
export function calendarDaysBetween(from: Date, to: Date): number {
  // Compare as UTC midnights so a 23- or 25-hour local day cannot change the count.
  const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b - a) / 86_400_000);
}

/**
 * Calendar age. Returns null when `birth` is after `today`.
 */
export function calculateAge(birth: Date, today: Date = new Date()): Age | null {
  const b = startOfDay(birth);
  const now = startOfDay(today);
  if (b > now) return null;

  let years = now.getFullYear() - b.getFullYear();
  let months = now.getMonth() - b.getMonth();
  let days = now.getDate() - b.getDate();

  if (days < 0) {
    months -= 1;
    // Borrow from the month that precedes today, clamped so a birth day that
    // does not exist in that month cannot drive the result negative.
    const prevMonth = now.getMonth() - 1;
    const y = prevMonth < 0 ? now.getFullYear() - 1 : now.getFullYear();
    const m = (prevMonth + 12) % 12;
    days += Math.min(daysInMonth(y, m), Math.max(daysInMonth(y, m), b.getDate()));
    // The line above keeps `days` non-negative for every real calendar case;
    // guard anyway so no impossible value can ever reach the UI.
    if (days < 0) days = 0;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = calendarDaysBetween(b, now);

  let next = anniversaryIn(b, now.getFullYear());
  const isBirthdayToday = next.getTime() === now.getTime();
  if (next < now) next = anniversaryIn(b, now.getFullYear() + 1);

  return {
    years,
    months,
    days,
    totalDays,
    totalWeeks: Math.floor(totalDays / 7),
    nextBirthday: next,
    daysToNextBirthday: isBirthdayToday ? 0 : calendarDaysBetween(now, next),
    isBirthdayToday,
    weekday: WEEKDAYS[b.getDay()],
  };
}

/** Today as yyyy-mm-dd in LOCAL time, for an <input type="date"> max. */
export function todayInputValue(today: Date = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${today.getFullYear()}-${p(today.getMonth() + 1)}-${p(today.getDate())}`;
}
