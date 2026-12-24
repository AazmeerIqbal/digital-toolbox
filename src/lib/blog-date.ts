/**
 * Format an ISO date (yyyy-mm-dd) for display.
 *
 * new Date("yyyy-mm-dd") is UTC midnight, so formatting it in local time shows
 * the previous day anywhere west of Greenwich. Format in UTC instead.
 */
export function formatBlogDate(iso: string, month: "long" | "short" = "long"): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month,
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}
