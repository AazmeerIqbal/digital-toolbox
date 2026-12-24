/**
 * Parse a page-range expression like "1-3, 5, 9-12".
 *
 * The previous inline parser silently discarded anything it could not read:
 * "5-" produced nothing (NaN end), "3-1" produced nothing, "999" on a 3-page
 * document produced nothing, and "1,1,1" produced three duplicate files. A
 * user who typed "1-3,9-12" against a 5-page PDF got three files and a
 * success toast, never learning half the request was dropped.
 */

export interface PageRangeResult {
  /** Zero-based page indices, deduplicated and ascending. */
  indices: number[];
  /** Fragments that could not be parsed or fell outside the document. */
  invalid: string[];
}

export function parsePageRange(input: string, totalPages: number): PageRangeResult {
  const invalid: string[] = [];
  const pages = new Set<number>();

  const trimmed = input.trim();
  // An empty expression means "every page", which is the useful default.
  if (trimmed === "") {
    return {
      indices: Array.from({ length: Math.max(0, totalPages) }, (_, i) => i),
      invalid,
    };
  }

  for (const raw of trimmed.split(",")) {
    const part = raw.trim();
    if (part === "") continue;

    // n | n-m | n- (to the end) | -m (from the start)
    const match = /^(\d+)?\s*(-)?\s*(\d+)?$/.exec(part);
    if (!match || (!match[1] && !match[3])) {
      invalid.push(part);
      continue;
    }

    const [, startRaw, dash, endRaw] = match;
    let start: number;
    let end: number;

    if (!dash) {
      start = end = Number(startRaw);
    } else {
      start = startRaw ? Number(startRaw) : 1;
      end = endRaw ? Number(endRaw) : totalPages;
    }

    if (start < 1 || end < start || start > totalPages) {
      invalid.push(part);
      continue;
    }

    for (let p = start; p <= Math.min(end, totalPages); p++) {
      pages.add(p - 1);
    }
  }

  return { indices: [...pages].sort((a, b) => a - b), invalid };
}

/** Human-readable summary, e.g. "1-3, 5, 9-12". */
export function describePages(indices: number[]): string {
  if (indices.length === 0) return "none";
  const parts: string[] = [];
  let runStart = indices[0];
  let prev = indices[0];

  for (let i = 1; i <= indices.length; i++) {
    const current = indices[i];
    if (current !== prev + 1) {
      parts.push(runStart === prev ? `${runStart + 1}` : `${runStart + 1}-${prev + 1}`);
      runStart = current;
    }
    prev = current;
  }
  return parts.join(", ");
}
