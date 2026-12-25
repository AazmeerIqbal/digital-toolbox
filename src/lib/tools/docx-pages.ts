/**
 * Render a .docx into real pages.
 *
 * docx-preview only starts a new page at a manual page break, so an ordinary
 * report came out as one page several sheets tall, with one footer. It also
 * numbers lists with CSS counters, which are lost when a page is captured on
 * its own: every item in the PDF read "1.". This module lets docx-preview do
 * the drawing, then writes list numbers as text, cuts the result into pages
 * of the size set in Word, and gives each page its own header, footer and
 * page number.
 */
import { renderDocument, parseAsync } from "docx-preview";

const CLASS = "docx-preview";
const MARK = "tz-section-";
const PAGE_MARK = "\uE000";
const TOTAL_MARK = "\uE001";

const OPTIONS = {
  className: CLASS,
  breakPages: true,
  ignoreLastRenderedPageBreak: true,
  useBase64URL: true,
};

// ── The parts of docx-preview's document tree used here ─────────────────────

interface Ref {
  id: string;
  type: string;
}
interface SectionProps {
  type?: string;
  pageSize?: { width?: string; height?: string };
  titlePage?: boolean;
  headerRefs?: Ref[];
  footerRefs?: Ref[];
  pageNumber?: { start?: number };
}
interface DocNode {
  type: string;
  children?: DocNode[];
  text?: string;
  charType?: string;
  fieldRun?: boolean;
  className?: string;
  styleName?: string;
  keepNext?: boolean;
  sectionProps?: SectionProps;
  name?: string;
}
interface Style {
  id: string;
  basedOn?: string;
  paragraphProps?: { keepNext?: boolean };
}
export interface NumberingLevel {
  id: string;
  level: number;
  start: number;
  levelText?: string;
  format?: string;
  suff?: string;
  bullet?: unknown;
  rStyle?: Record<string, string>;
  pStyle?: Record<string, string>;
  /** Lists made from the same definition count on from each other... */
  shared?: string;
  /** ...unless this one restarts at a number of its own. */
  restart?: number;
}

// ── List numbers ────────────────────────────────────────────────────────────

function roman(n: number): string {
  const table: Array<[number, string]> = [
    [1000, "m"], [900, "cm"], [500, "d"], [400, "cd"], [100, "c"], [90, "xc"],
    [50, "l"], [40, "xl"], [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"],
  ];
  let out = "";
  for (const [value, digits] of table) {
    while (n >= value) {
      out += digits;
      n -= value;
    }
  }
  return out;
}

export function formatNumber(n: number, format = "decimal"): string {
  // Word repeats the letter after z: 27 is "aa", 28 is "bb".
  const letters = () =>
    n < 1 ? "" : String.fromCharCode(97 + ((n - 1) % 26)).repeat(Math.ceil(n / 26));
  switch (format) {
    case "none":
      return "";
    case "lowerLetter":
      return letters();
    case "upperLetter":
      return letters().toUpperCase();
    case "lowerRoman":
      return roman(n);
    case "upperRoman":
      return roman(n).toUpperCase();
    case "decimalZero":
      return String(n).padStart(2, "0");
    default:
      return String(n);
  }
}

/** Word's bullets are private codes in the Symbol and Wingdings fonts. */
const BULLETS: Record<string, string> = {
  "\uF0B7": "•",
  "\uF0A7": "▪",
  "\uF0D8": "➢",
  "\uF0FC": "✓",
  "\uF076": "❖",
  "\uF02D": "–",
};

/** Returns a function giving the text of each list marker, in document order. */
export function createListNumberer(levels: NumberingLevel[]) {
  const counts = new Map<string, number[]>();
  const restarted = new Set<string>();
  const find = (id: string, level: number) =>
    levels.find((l) => String(l.id) === id && l.level === level);

  return (id: string, level: number): string | null => {
    const def = find(id, level);
    if (!def?.levelText || def.bullet) return null;
    const key = def.shared ?? id;
    const list = counts.get(key) ?? [];
    counts.set(key, list);
    if (def.restart != null && !restarted.has(`${id}-${level}`)) {
      restarted.add(`${id}-${level}`);
      list[level] = def.restart - 1;
    }
    const start = (l: number) => find(id, l)?.start ?? 1;
    list[level] = (list[level] ?? start(level) - 1) + 1;
    list.length = level + 1;
    return def.levelText
      .replace(/%(\d)/g, (_, d: string) => {
        const l = Number(d) - 1;
        return formatNumber(list[l] ?? start(l), find(id, l)?.format);
      })
      .replace(/[\uF000-\uF0FF]/g, (c) => BULLETS[c] ?? "•");
  };
}

interface NumberingPart {
  domNumberings?: NumberingLevel[];
  numberings?: Array<{
    id: string;
    abstractId: string;
    overrides?: Array<{ level: number; start?: number }>;
  }>;
}

/**
 * docx-preview keeps one list per definition, so when Word restarts a list
 * the earlier ones lose their numbers and indents. Give each its levels back.
 */
export function levelsForEveryList(part?: NumberingPart): NumberingLevel[] {
  const known = part?.domNumberings ?? [];
  const lists = part?.numberings ?? [];
  if (lists.length === 0) return known;
  return lists.flatMap((list) => {
    const twins = lists.filter((l) => l.abstractId === list.abstractId).map((l) => String(l.id));
    return known
      .filter((l) => twins.includes(String(l.id)))
      .map((l) => ({
        ...l,
        id: String(list.id),
        shared: `abstract-${list.abstractId}`,
        restart: list.overrides?.find((o) => o.level === l.level)?.start,
      }));
  });
}

function writeListNumbers(root: HTMLElement, part?: NumberingPart) {
  const levels = levelsForEveryList(part);
  const next = createListNumberer(levels);
  for (const p of root.querySelectorAll<HTMLElement>(`p[class*="${CLASS}-num-"]`)) {
    const match = /-num-(\d+)-(\d+)/.exec(p.className);
    if (!match) continue;
    const marker = next(match[1], Number(match[2]));
    if (marker === null) continue;

    const def = levels.find((l) => String(l.id) === match[1] && l.level === Number(match[2]));
    for (const [key, value] of Object.entries(def?.pStyle ?? {})) {
      // Only where the stylesheet has no rule for this list.
      const styled = part?.domNumberings?.some((l) => String(l.id) === match[1]);
      if (!styled && !p.style.getPropertyValue(key)) p.style.setProperty(key, value);
    }
    const span = document.createElement("span");
    span.textContent = marker;
    for (const [key, value] of Object.entries(def?.rStyle ?? {})) {
      // The bullet characters above exist in ordinary fonts.
      if (key === "font-family" && def?.format === "bullet") continue;
      span.style.setProperty(key, value);
    }
    // Fill the hanging indent, which is where Word's tab after the number ends.
    const hanging = -parseFloat(getComputedStyle(p).textIndent) || 0;
    span.style.display = "inline-block";
    span.style.textIndent = "0";
    span.style.minWidth = `${Math.max(0, hanging)}px`;
    if (def?.suff !== "nothing") span.style.paddingRight = "0.3em";
    span.style.boxSizing = "border-box";
    p.prepend(span);
    p.classList.add("tz-numbered");
  }
}

// ── Page number fields ──────────────────────────────────────────────────────

/** Replace PAGE and NUMPAGES fields, which hold a stale number, with marks. */
function markPageFields(node: DocNode) {
  if (!node.children) return;
  const out: DocNode[] = [];
  let field: DocNode[] | null = null;
  let depth = 0;

  for (const child of node.children) {
    const chars = child.children?.filter((c) => c.type === "complexField") ?? [];
    const opens = chars.filter((c) => c.charType === "begin").length;
    const closes = chars.filter((c) => c.charType === "end").length;

    if (!field && opens > 0) field = [];
    if (!field) {
      markPageFields(child);
      out.push(child);
      continue;
    }

    field.push(child);
    depth += opens - closes;
    if (depth > 0) continue;

    const code = field
      .flatMap((r) => r.children ?? [])
      .filter((c) => c.type === "instruction")
      .map((c) => c.text ?? "")
      .join("");
    const mark = /^\s*PAGE\b/i.test(code)
      ? PAGE_MARK
      : /^\s*NUMPAGES\b/i.test(code)
        ? TOTAL_MARK
        : null;
    if (mark) {
      const model = field.find((r) => !r.fieldRun && r.type === "run") ?? field[0];
      out.push({ ...model, fieldRun: false, children: [{ type: "text", text: mark }] });
    } else {
      out.push(...field);
    }
    field = null;
    depth = 0;
  }
  if (field) out.push(...field);
  node.children = out;
}

function fillMarks(root: HTMLElement, mark: string, value: string) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n.nodeValue?.includes(mark)) n.nodeValue = n.nodeValue.split(mark).join(value);
  }
}

// ── Cutting pages ───────────────────────────────────────────────────────────

const flowsOf = (page: HTMLElement) =>
  Array.from(page.children).filter(
    (c): c is HTMLElement => c.tagName === "ARTICLE" || c.tagName === "OL",
  );

const bottomOf = (el: Element) => el.getBoundingClientRect().bottom;

/** Position of the first character or picture for which `past` is true. */
function findInParagraph(
  p: HTMLElement,
  past: (rect: DOMRect) => boolean,
): { node: Node; offset: number; rect: DOMRect } | null {
  const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  const range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n instanceof Element) {
      if (n.tagName !== "IMG" && n.tagName !== "svg") continue;
      const rect = n.getBoundingClientRect();
      if (rect.height > 0 && past(rect)) {
        const parent = n.parentNode!;
        return { node: parent, offset: Array.from(parent.childNodes).indexOf(n as ChildNode), rect };
      }
      continue;
    }
    const length = n.nodeValue?.length ?? 0;
    if (length === 0) continue;
    const charRect = (i: number): DOMRect | null => {
      for (let j = i; j < length; j++) {
        range.setStart(n!, j);
        range.setEnd(n!, j + 1);
        const rects = range.getClientRects();
        const rect = rects[rects.length - 1];
        if (rect && rect.height > 0) return rect;
      }
      return null;
    };
    const isPast = (i: number) => {
      const rect = charRect(i);
      return rect ? past(rect) : false;
    };
    let last = length - 1;
    while (last > 0 && !charRect(last)) last--;
    if (!isPast(last)) continue;
    let lo = 0;
    let hi = last;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (isPast(mid)) hi = mid;
      else lo = mid + 1;
    }
    return { node: n, offset: lo, rect: charRect(lo)! };
  }
  return null;
}

function splitParagraph(p: HTMLElement, limit: number, isFirst: boolean): HTMLElement | null {
  const box = p.getBoundingClientRect();
  const cutAt = (y: number) => {
    const hit = findInParagraph(p, (r) => r.bottom > y);
    if (!hit) return null;
    // Step back to the start of that line, past any smaller text on it.
    return findInParagraph(p, (r) => (r.top + r.bottom) / 2 > hit.rect.top) ?? hit;
  };

  let cut = cutAt(limit);
  if (!cut) return null;
  const line = parseFloat(getComputedStyle(p).lineHeight) || cut.rect.height;
  // Like Word, do not leave a single line alone on either page.
  if (box.bottom - cut.rect.top < line * 1.6) cut = cutAt(cut.rect.top - line / 2) ?? cut;
  const kept = cut.rect.top - box.top;
  if (kept < line * (isFirst ? 0.6 : 1.6)) return null;

  const range = document.createRange();
  range.setStart(cut.node, cut.offset);
  range.setEnd(p, p.childNodes.length);
  const tail = p.cloneNode(false) as HTMLElement;
  tail.append(range.extractContents());
  tail.classList.add("tz-continued");
  tail.style.textIndent = "0";
  tail.style.marginTop = "0";
  return tail;
}

function splitTable(table: HTMLElement, limit: number, isFirst: boolean): HTMLElement | null {
  const rows = Array.from((table as HTMLTableElement).rows);
  let at = rows.findIndex((r) => bottomOf(r) > limit);
  if (at < 0) return null;
  // Do not cut through a cell that spans several rows.
  const cutsCell = (i: number) =>
    rows.slice(0, i).some((r, j) => Array.from(r.cells).some((c) => j + c.rowSpan > i));
  while (at > 0 && cutsCell(at)) at--;
  if (at === 0) {
    if (!isFirst) return null;
    at = 1;
    while (at < rows.length && cutsCell(at)) at++;
    if (at >= rows.length) return null;
  }
  const tail = table.cloneNode(false) as HTMLElement;
  table.querySelectorAll(":scope > colgroup").forEach((g) => tail.append(g.cloneNode(true)));
  tail.append(...rows.slice(at));
  return tail;
}

/** How many blocks of a multi-column article fit on the page. */
function blocksThatFit(page: HTMLElement, blocks: HTMLElement[], height: number): number {
  let lo = 0;
  let hi = blocks.length;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    blocks.forEach((b, i) => b.classList.toggle("tz-hidden", i >= mid));
    if (page.offsetHeight <= height + 1) lo = mid;
    else hi = mid - 1;
  }
  blocks.forEach((b) => b.classList.remove("tz-hidden"));
  return lo;
}

/**
 * Fit a page that is only just too tall. Spacing after its last paragraph
 * does not count, and the browser's lines run slightly taller than Word's, so
 * a few pixels may use the bottom margin rather than make another page.
 */
function settle(page: HTMLElement, height: number, padding: number): boolean {
  if (page.offsetHeight - height <= 1) return true;
  const last = flowsOf(page).pop()?.lastElementChild as HTMLElement | null | undefined;
  const margin = last?.style.marginBottom ?? "";
  if (last) last.style.marginBottom = "0";
  const overflow = page.offsetHeight - height;
  if (overflow <= Math.min(16, padding / 3)) {
    if (overflow > 0) page.style.paddingBottom = `${padding - overflow}px`;
    return true;
  }
  if (last) last.style.marginBottom = margin;
  return false;
}

/**
 * Move whatever does not fit on `page` to a new page placed after it.
 * Returns the new page, or null when everything fits.
 */
function cutPage(page: HTMLElement, height: number): HTMLElement | null {
  const padding = parseFloat(getComputedStyle(page).paddingBottom) || 0;
  if (settle(page, height, padding)) return null;
  const overflow = page.offsetHeight - height;

  const flows = flowsOf(page);
  if (flows.length === 0) return null;
  const limit = bottomOf(flows[flows.length - 1]) - overflow + 0.5;

  let first: HTMLElement | null = null;
  for (const [f, flow] of flows.entries()) {
    const blocks = Array.from(flow.children) as HTMLElement[];
    if (bottomOf(flow) <= limit) continue;

    if (Number(getComputedStyle(flow).columnCount) > 1) {
      flows.slice(f + 1).forEach((x) => x.classList.add("tz-hidden"));
      const fit = blocksThatFit(page, blocks, height);
      flows.forEach((x) => x.classList.remove("tz-hidden"));
      first = blocks[f === 0 ? Math.max(1, fit) : fit] ?? null;
      if (first) break;
      continue;
    }

    const index = blocks.findIndex((b) => bottomOf(b) > limit);
    if (index < 0) continue;
    const block = blocks[index];
    const isFirst = index === 0 && f === 0;
    const tail =
      block.tagName === "P"
        ? splitParagraph(block, limit, isFirst)
        : block.tagName === "TABLE"
          ? splitTable(block, limit, isFirst)
          : null;
    if (tail) {
      block.after(tail);
      first = tail;
    } else {
      // Keep a heading with the text below it.
      let start = index;
      while (start > 0 && blocks[start - 1].classList.contains("tz-keep")) start--;
      if (start === 0 && f === 0) start = index;
      // Nothing smaller can move, so this one block stays and the page grows.
      if (start === 0 && f === 0) start = 1;
      first = blocks[start] ?? (flows[f + 1]?.firstElementChild as HTMLElement | null) ?? null;
    }
    break;
  }
  if (!first) return null;

  const flow = first.parentElement!;
  const next = page.cloneNode(false) as HTMLElement;
  next.style.paddingBottom = `${padding}px`;
  const rest = flow.cloneNode(false) as HTMLElement;
  const blocks = Array.from(flow.children);
  const at = blocks.indexOf(first);
  if (flow.tagName === "OL") {
    (rest as HTMLOListElement).start = (flow as HTMLOListElement).start + at;
  }
  rest.append(...blocks.slice(at));
  next.append(rest, ...flows.slice(flows.indexOf(flow) + 1));
  if (flow.children.length === 0) flow.remove();
  page.after(next);
  settle(page, height, padding);
  return next;
}

/** Only the last block of a page may push the footer down. */
function closeGaps(page: HTMLElement) {
  const flows = flowsOf(page);
  flows.forEach((f, i) => {
    f.style.marginBottom = i === flows.length - 1 ? "auto" : "0";
  });
}

// ── Rendering ───────────────────────────────────────────────────────────────

/**
 * Render a document off screen and return the element holding its pages.
 * The caller moves it into the page or removes it.
 */
export async function renderDocxPages(
  data: ArrayBuffer,
): Promise<{ host: HTMLElement; pages: HTMLElement[] }> {
  const doc = await parseAsync(data, OPTIONS);
  const body = doc.documentPart.body as DocNode & { children: DocNode[]; props: SectionProps };

  // Mark where each Word section starts, so its settings can be found later.
  const sections: SectionProps[] = [];
  const children: DocNode[] = [];
  let atStart = true;
  for (const child of body.children) {
    if (atStart) {
      children.push({ type: "bookmarkStart", name: `${MARK}${sections.length}` });
      atStart = false;
    }
    children.push(child);
    if (child.type === "paragraph" && child.sectionProps) {
      sections.push(child.sectionProps);
      atStart = true;
    }
  }
  if (!atStart) sections.push(body.props ?? {});
  body.children = children;

  const styles: Style[] = doc.stylesPart?.styles ?? [];
  const keepsNext = (id?: string, depth = 0): boolean => {
    const style = id ? styles.find((s) => s.id === id) : undefined;
    if (!style || depth > 10) return false;
    return style.paragraphProps?.keepNext ?? keepsNext(style.basedOn, depth + 1);
  };
  for (const child of children) {
    if (child.type === "paragraph" && (child.keepNext ?? keepsNext(child.styleName))) {
      child.className = `${child.className ?? ""} tz-keep`.trim();
    }
  }

  // A section without its own header or footer uses the previous section's.
  for (const kind of ["headerRefs", "footerRefs"] as const) {
    let inherited: Ref[] = [];
    for (const section of sections) {
      const own = section[kind] ?? [];
      inherited = [...own, ...inherited.filter((r) => !own.some((o) => o.type === r.type))];
      section[kind] = inherited;
    }
  }

  const host = document.createElement("div");
  host.style.cssText = "position:absolute;left:-99999px;top:0;background:#fff;z-index:-1;";
  document.body.appendChild(host);

  try {
    await renderDocument(doc, host, host, {
      ...OPTIONS,
      renderHeaders: false,
      renderFooters: false,
    });
    const extra = document.createElement("style");
    extra.textContent = `
.${CLASS} p.tz-numbered:before, .${CLASS} p.tz-continued:before { content: none !important; display: none !important; }
.${CLASS} p.tz-continued { list-style: none; }
.${CLASS} .tz-hidden { display: none !important; }`;
    host.prepend(extra);

    writeListNumbers(host, doc.numberingPart);

    const templates = await renderHeadersAndFooters(doc, body, sections);

    // Pictures and embedded fonts change the height of a page.
    await Promise.allSettled(Array.from(host.querySelectorAll("img"), (img) => img.decode()));
    await document.fonts.ready;

    const queue = Array.from(host.querySelectorAll<HTMLElement>(`section.${CLASS}`));
    const pages: HTMLElement[] = [];
    const settings: string =
      (await doc.documentPart._package?.load?.("word/settings.xml")?.catch(() => null)) ?? "";
    const usesEven = /<w:evenAndOddHeaders(?![^>]*val="(?:0|false)")/.test(String(settings));

    let current = 0;
    let carried: number | null = null;
    let number = 0;

    // Work out each rendered page's section, and join what Word keeps together.
    const starts: Array<{ page: HTMLElement; section: number; isStart: boolean }> = [];
    for (const page of queue) {
      let started: number | null = carried;
      carried = null;
      page.querySelectorAll(`span[id^="${MARK}"]`).forEach((m) => {
        started = Number(m.id.slice(MARK.length));
        m.remove();
      });
      const isEmpty = flowsOf(page).every((f) => f.children.length === 0);
      if (isEmpty && queue.length > 1) {
        carried = started;
        page.remove();
        continue;
      }
      const previous = starts[starts.length - 1];
      if (started !== null) current = started;
      const size = sections[current]?.pageSize;
      const before = sections[current - 1]?.pageSize;
      if (
        started !== null &&
        previous &&
        sections[current]?.type === "continuous" &&
        size?.width === before?.width &&
        size?.height === before?.height
      ) {
        previous.page.append(...flowsOf(page));
        page.remove();
        continue;
      }
      starts.push({ page, section: current, isStart: started !== null });
    }

    for (const { page: firstPage, section, isStart } of starts) {
      const props = sections[section] ?? {};
      if (isStart && props.pageNumber?.start != null && !Number.isNaN(props.pageNumber.start)) {
        number = props.pageNumber.start - 1;
      }
      let page: HTMLElement | null = firstPage;
      let first = isStart;
      while (page) {
        number += 1;
        const type = first && props.titlePage ? "first" : usesEven && number % 2 === 0 ? "even" : "default";
        const template = templates.get(`${section}-${type}`);
        if (template?.header) page.prepend(template.header.cloneNode(true));
        if (template?.footer) page.append(template.footer.cloneNode(true));
        closeGaps(page);
        const height = parseFloat(getComputedStyle(page).minHeight) || page.offsetHeight;
        const next = cutPage(page, height);
        closeGaps(page);
        fillMarks(page, PAGE_MARK, String(number));
        pages.push(page);
        page = next;
        first = false;
      }
    }
    pages.forEach((p) => fillMarks(p, TOTAL_MARK, String(pages.length)));
    return { host, pages };
  } catch (err) {
    host.remove();
    throw err;
  }
}

/** Draw every section's first, even and default header and footer once. */
async function renderHeadersAndFooters(
  doc: Awaited<ReturnType<typeof parseAsync>>,
  body: DocNode & { children: DocNode[]; props: SectionProps },
  sections: SectionProps[],
) {
  const marked = new Set<string>();
  const keys: string[] = [];
  const children: DocNode[] = [];
  sections.forEach((section, i) => {
    for (const type of ["first", "even", "default"]) {
      const pick = (refs: Ref[] = []) =>
        refs.filter((r) => r.type === type).map((r) => ({ ...r, type: "default" }));
      const headerRefs = pick(section.headerRefs);
      const footerRefs = pick(section.footerRefs);
      for (const { id } of [...headerRefs, ...footerRefs]) {
        if (marked.has(id)) continue;
        marked.add(id);
        const part = doc.findPartByRelId(id, doc.documentPart);
        if (part?.rootElement) markPageFields(part.rootElement);
      }
      keys.push(`${i}-${type}`);
      children.push({
        type: "paragraph",
        children: [],
        sectionProps: { ...section, titlePage: false, headerRefs, footerRefs },
      });
    }
  });

  body.children = children;
  const scratch = document.createElement("div");
  await renderDocument(doc, scratch, scratch, OPTIONS);

  const drawn = Array.from(scratch.querySelectorAll<HTMLElement>(`section.${CLASS}`));
  return new Map(
    keys.map((key, i) => [
      key,
      {
        header: drawn[i]?.querySelector<HTMLElement>(":scope > header") ?? null,
        footer: drawn[i]?.querySelector<HTMLElement>(":scope > footer") ?? null,
      },
    ]),
  );
}
