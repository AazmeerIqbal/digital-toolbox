/**
 * Shared browser-API helpers.
 *
 * These exist because the same two operations were reimplemented across the
 * tool pages, each copy carrying the same two defects:
 *   - clipboard writes were never awaited, so a rejected write still showed a
 *     "Copied!" confirmation and logged an unhandled rejection;
 *   - downloads revoked the object URL in the same tick as the click, which
 *     aborts the download in Firefox and Safari.
 */

export type CopyResult = { ok: true } | { ok: false; reason: string };

/**
 * Copy text to the clipboard, reporting failure instead of swallowing it.
 *
 * navigator.clipboard is undefined on insecure origins (a plain-http LAN or
 * staging deploy), and writeText rejects without transient user activation or
 * when the document is not focused. Falls back to the legacy execCommand path,
 * which still works on insecure origins.
 */
export async function copyText(text: string): Promise<CopyResult> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return { ok: true };
    }
  } catch {
    // fall through to the legacy path
  }

  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    // Keep it out of view and out of the tab order, but still selectable.
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:-9999px;opacity:0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok ? { ok: true } : { ok: false, reason: "The browser refused the copy." };
  } catch (err) {
    return {
      ok: false,
      reason: err instanceof Error ? err.message : "Clipboard unavailable.",
    };
  }
}

/**
 * Trigger a download of `blob` as `filename`.
 *
 * The anchor is attached to the document (required by Firefox) and the object
 * URL is revoked on a later turn, once the browser has taken the blob.
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Convenience wrapper for text payloads. */
export function downloadText(text: string, filename: string, mime: string): void {
  downloadBlob(new Blob([text], { type: mime }), filename);
}

/**
 * Read/write localStorage without throwing.
 *
 * setItem throws QuotaExceededError past the origin quota and throws
 * unconditionally in Safari private browsing; an unguarded call aborts the
 * surrounding handler, so the user gets neither the save nor an error.
 */
export const safeStorage = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string): boolean {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  },
  remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch {
      /* nothing useful to do */
    }
  },
};
