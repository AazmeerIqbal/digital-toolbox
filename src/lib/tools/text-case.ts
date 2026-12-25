/**
 * Unicode-correct text case conversions.
 *
 * The previous inline versions were ASCII-only and silently destroyed text:
 * `élan vital` became `lan_vital` in snake_case and `éLan Vital` in Title
 * Case (the ASCII `\w` skipped the accented char and capitalised mid-word),
 * while Cyrillic and CJK input was reduced to a single separator or deleted
 * outright. The eight formats also disagreed with each other about what
 * counted as a word, so they are now all built on one tokeniser.
 */

/** Words that stay lowercase inside a title, per common style guides. */
const TITLE_STOP_WORDS = new Set([
  "a", "an", "and", "as", "at", "but", "by", "for", "in", "nor", "of",
  "on", "or", "per", "the", "to", "up", "via", "vs",
]);

/** An all-caps token of 2+ characters is an acronym worth preserving. */
const isAcronym = (word: string) => /^[\p{Lu}\p{N}]{2,}$/u.test(word);

/** Strip diacritics so `café` folds to `cafe` rather than losing the `é`. */
export function foldDiacritics(text: string): string {
  // Latin letters only: in other scripts the mark is part of the letter, and
  // removing it turned й into и and broke Hindi and Japanese words.
  return text
    .normalize("NFKD")
    .replace(/(\p{Script=Latin})\p{M}+/gu, "$1")
    .normalize("NFC");
}

/**
 * Split text into words, honouring existing camelCase and PascalCase
 * boundaries and treating any run of non-alphanumerics as a separator.
 */
export function tokenize(text: string): string[] {
  return text
    // don't becomes dont, not don + t.
    .replace(/(\p{L})['’](?=\p{L})/gu, "$1")
    // Insert a boundary at lower->upper and at acronym->Word transitions.
    .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2")
    .replace(/(\p{Lu}+)(\p{Lu}\p{Ll})/gu, "$1 $2")
    // Vowel signs (\p{M}) belong to the word in Hindi and similar scripts.
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter(Boolean);
}

export const toUpper = (text: string) => text.toUpperCase();
export const toLower = (text: string) => text.toLowerCase();

const contentCount = (words: string[]) => words.filter((w) => w.trim()).length;

/**
 * Title Case with stop words, acronym preservation, and capitalisation
 * after hyphens and name prefixes (O'Brien), but not contractions (don't).
 */
export function toTitleCase(text: string): string {
  const words = text.split(/(\s+)/);
  // In text that is all capitals, every word would look like an acronym and
  // nothing would change.
  const allCaps = !/\p{Ll}/u.test(text) && contentCount(words) > 1;
  // Index of the first and last non-whitespace segment; those always
  // capitalise regardless of being stop words.
  const contentIdx = words
    .map((w, i) => (w.trim() ? i : -1))
    .filter((i) => i >= 0);
  const first = contentIdx[0];
  const last = contentIdx[contentIdx.length - 1];

  const isStop = (word: string) =>
    TITLE_STOP_WORDS.has(word.toLowerCase().replace(/[^\p{L}]/gu, ""));
  // A new line or a finished sentence starts again with a capital; "vs." is
  // an abbreviation, not the end of a sentence.
  const startsAfresh = (i: number) =>
    i === first ||
    words[i - 1].includes("\n") ||
    (/[.!?:]["'”’)\]]*$/.test(words[i - 2] ?? "") && !isStop(words[i - 2]));

  return words
    .map((word, i) => {
      if (!word.trim()) return word;
      if (!allCaps && isAcronym(word)) return word; // NASA stays NASA

      const lower = word.toLowerCase();
      if (!startsAfresh(i) && i !== last && isStop(word)) {
        return lower;
      }
      // First letter, past any opening quote or bracket; after each hyphen;
      // and after a one-letter prefix, so O'Brien but not Don'T.
      return lower
        .replace(/(^[^\p{L}\p{N}]*|-)(\p{L})/gu, (_m, sep: string, ch: string) => sep + ch.toUpperCase())
        .replace(/(^|[^\p{L}])(\p{L}['’])(\p{L})(?=\p{L}{2})/gu, (_m, a: string, b: string, ch: string) => a + b + ch.toUpperCase());
    })
    .join("");
}

/** Capitalise the first letter of each sentence and of each new line. */
export function toSentenceCase(text: string): string {
  return text
    .toLowerCase()
    .replace(/(^[^\p{L}\p{N}]*|[.!?]["'”’)\]]*\s+["'“‘([]*|\n[^\p{L}\p{N}]*)(\p{L})/gu, (_m, pre: string, ch: string) => pre + ch.toUpperCase());
}

export function toCamelCase(text: string): string {
  const words = tokenize(foldDiacritics(text));
  return words
    .map((w, i) =>
      i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(),
    )
    .join("");
}

export function toPascalCase(text: string): string {
  return tokenize(foldDiacritics(text))
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join("");
}

/** Join tokens with a separator; shared by snake, kebab, dot and path case. */
function joinWith(text: string, sep: string, transform: (w: string) => string = (w) => w.toLowerCase()) {
  return tokenize(foldDiacritics(text)).map(transform).join(sep);
}

export const toSnakeCase = (text: string) => joinWith(text, "_");
export const toKebabCase = (text: string) => joinWith(text, "-");
export const toDotCase = (text: string) => joinWith(text, ".");
export const toPathCase = (text: string) => joinWith(text, "/");
export const toConstantCase = (text: string) => joinWith(text, "_", (w) => w.toUpperCase());
export const toTrainCase = (text: string) =>
  joinWith(text, "-", (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());

/**
 * Alternating case over letters only, iterating by code point.
 *
 * `split("")` broke surrogate pairs, so a single emoji consumed two slots and
 * shifted the alternation for everything after it.
 */
export function toAlternatingCase(text: string): string {
  let i = 0;
  return [...text]
    .map((ch) => {
      if (!/\p{L}/u.test(ch)) return ch; // punctuation does not consume a slot
      const out = i % 2 === 0 ? ch.toLowerCase() : ch.toUpperCase();
      i++;
      return out;
    })
    .join("");
}

export const toInverseCase = (text: string) =>
  [...text]
    .map((c) => (c === c.toLowerCase() ? c.toUpperCase() : c.toLowerCase()))
    .join("");

// ── Statistics ──────────────────────────────────────────────────────────────

export function wordCount(text: string): number {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}

/**
 * User-perceived characters, not UTF-16 code units.
 *
 * `"😀".length` is 2 and a family emoji is 11, so the old count was simply
 * wrong for anything outside the BMP.
 */
export function charCount(text: string): number {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    let n = 0;
    for (const _ of seg.segment(text)) n++;
    return n;
  }
  return [...text].length;
}

export const charCountNoSpaces = (text: string) => charCount(text.replace(/\s/g, ""));

export function lineCount(text: string): number {
  if (text === "") return 0;
  return text.replace(/\r\n/g, "\n").split("\n").length;
}

export function sentenceCount(text: string): number {
  const matches = text.match(/[^.!?]+[.!?]+/g);
  const trailing = text.replace(/[^.!?]+[.!?]+/g, "").trim();
  return (matches?.length ?? 0) + (trailing ? 1 : 0);
}

/**
 * Collapse runs of spaces without destroying paragraph structure.
 *
 * The old version used /\s+/g, which treats newlines as whitespace, so a
 * multi-paragraph document collapsed to one line — written straight back
 * over the input with no undo.
 */
export function removeExtraSpaces(text: string): string {
  return text
    .replace(/[^\S\r\n]+/g, " ")
    .split("\n")
    .map((line) => line.trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");
}
