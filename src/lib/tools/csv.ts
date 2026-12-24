/**
 * RFC 4180 CSV serialisation with spreadsheet formula-injection defence.
 */

/**
 * Escape one cell.
 *
 * Two separate concerns:
 *  - RFC 4180 quoting, so commas, quotes and newlines inside a value cannot
 *    break the row structure;
 *  - formula injection. Excel, Google Sheets and LibreOffice evaluate a cell
 *    beginning with = + - @ tab or CR as a formula, which can exfiltrate data
 *    or run commands when the file is opened. Prefixing an apostrophe
 *    neutralises it; the apostrophe is not shown by the spreadsheet.
 */
export function csvCell(value: unknown): string {
  if (value === null || value === undefined) return "";

  let s =
    typeof value === "object" ? JSON.stringify(value) : String(value);

  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  if (/["\n\r,]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

/** Flatten nested objects to dotted keys, since CSV has no nesting. */
export function flattenRow(
  row: Record<string, unknown>,
  prefix = "",
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value) && !(value instanceof Date)) {
      Object.assign(out, flattenRow(value as Record<string, unknown>, path));
    } else {
      out[path] = value;
    }
  }
  return out;
}

/**
 * Serialise rows to CSV.
 *
 * Emits CRLF line endings per the RFC, and prepends a BOM so Excel reads the
 * file as UTF-8 rather than mangling non-ASCII names.
 */
export function toCsv(rows: Record<string, unknown>[], withBom = true): string {
  if (rows.length === 0) return "";

  const flat = rows.map((r) => flattenRow(r));
  // Union of keys, so a row missing a field does not shift the columns.
  const columns = [...new Set(flat.flatMap((r) => Object.keys(r)))];

  const lines = [
    columns.map(csvCell).join(","),
    ...flat.map((row) => columns.map((c) => csvCell(row[c])).join(",")),
  ];

  return (withBom ? "﻿" : "") + lines.join("\r\n");
}
