/** The nights as a list on the letter: as roomy as possible, and never one left out. */
import { twoLines } from "../lib/phrases.ts";
import { fonts } from "./fonts.ts";
import type { Rect } from "./layout.ts";
import { monthDay, stampName, withoutYear, type StampItem } from "./stamp.ts";
import { shorten, wrap, type Line, type Measure } from "./typeset.ts";

/** Type larger than this looks like a poster, smaller is hard to read on a phone. */
const SIZES = [40, 38, 36, 34, 32, 30, 28, 26] as const;
const SMALLEST = 26;
const LEADING = 1.5;
/** Rows may move this close together to stay in one column. */
const TIGHT = 1.42;
/** How much a name may be squeezed before it is cut. */
const SQUEEZE = 0.82;

export interface NightList {
  lines: Line[];
  /** Baselines of the rows, for the rules of the paper. */
  rules: number[];
  /** Height used, from the top of the area. */
  height: number;
}

/** Up to this many nights the letter shows their stamps below the list, if there is room. */
export const WITH_STAMPS = 12;

/** Between date, city and name, in type sizes. */
const GAP = 0.45;

const baselines = (area: Rect, rows: number, leading: number): number[] =>
  Array.from({ length: rows }, (_, i) => area.y + (i + 1) * leading);

/** A name that is too long loses its second half: 日月潭文武傳奇…, not a piece of a word as in 日月潭文武傳奇慶…. */
function abridge(name: string, width: number, widthOf: (text: string) => number): string {
  if (widthOf(name) <= width) return name;
  const half = `${twoLines(name, widthOf)[0]}…`;
  return widthOf(half) <= width ? half : shorten(name, width, widthOf);
}

/**
 * One night per row in one or two columns: year (once), date, city, name.
 * Null when the rows do not fit, or, unless `cut` is allowed, when a name does not.
 */
function table(items: readonly StampItem[], area: Rect, columns: number, size: number, cut: boolean, measure: Measure): NightList | null {
  const perColumn = Math.ceil(items.length / columns);
  // A short list stays tight and leaves room for the stamps themselves.
  const loosest = size * LEADING * (items.length > WITH_STAMPS ? 1.3 : 1);
  const leading = Math.floor(Math.min(area.h / perColumn, loosest));
  if (leading < Math.floor(size * TIGHT)) return null;
  const rows = items.map((item) => ({
    year: item.date.slice(0, 4),
    date: monthDay(item.date),
    city: item.city,
    // Half a page is too narrow for some names in full.
    name: columns === 1 ? withoutYear(item.name) : stampName(item),
  }));
  const hand = (text: string) => measure(text, fonts.hand, size);
  const gap = size * GAP;
  const yearWidth = measure("2026", fonts.bold, size) + gap;
  const column = (texts: string[]) => {
    const width = Math.max(...texts.map(hand));
    return width > 0 ? width + gap : 0;
  };
  const dateWidth = column(rows.map(({ date }) => date));
  const cityWidth = column(rows.map(({ city }) => city));
  const between = size;
  const columnWidth = (area.w - between * (columns - 1)) / columns;
  const nameWidth = columnWidth - yearWidth - dateWidth - cityWidth;
  // A name cut down to a few letters says less than the city alone.
  if (nameWidth < size * 5) return null;
  if (!cut && rows.some(({ name }) => hand(name) * SQUEEZE > nameWidth)) return null;
  const lines = rows.flatMap(({ year, date, city, name }, i): Line[] => {
    const row = i % perColumn;
    const x = area.x + Math.floor(i / perColumn) * (columnWidth + between);
    const y = area.y + (row + 1) * leading;
    const written = { font: fonts.hand, size, y };
    const cells: Line[] = [
      ...(row === 0 || rows[i - 1]?.year !== year ? [{ text: year, font: fonts.bold, size, x, y }] : []),
      { ...written, text: date, x: x + yearWidth },
      { ...written, text: city, x: x + yearWidth + dateWidth },
      {
        ...written,
        text: abridge(name, nameWidth / SQUEEZE, hand),
        x: x + yearWidth + dateWidth + cityWidth,
        maxWidth: nameWidth,
      },
    ];
    return cells.filter(({ text }) => text !== "");
  });
  return { lines, rules: baselines(area, perColumn, leading), height: perColumn * leading };
}

/** One paragraph per year, made of what `entries` says about its nights. */
function paragraphs(
  items: readonly StampItem[],
  area: Rect,
  size: number,
  measure: Measure,
  entries: (year: readonly StampItem[]) => string[],
): NightList | null {
  const leading = Math.floor(size * LEADING);
  const hand = (text: string) => measure(text, fonts.hand, size);
  const yearWidth = measure("2026", fonts.bold, size) + size * GAP;
  const gap = size * 0.8;
  const years = new Map<string, StampItem[]>();
  for (const item of items) {
    const year = item.date.slice(0, 4);
    years.set(year, [...(years.get(year) ?? []), item]);
  }
  const lines: Line[] = [];
  let row = 0;
  for (const [year, nights] of years) {
    row++;
    lines.push({ text: year, font: fonts.bold, size, x: area.x, y: area.y + row * leading });
    let x = area.x + yearWidth;
    for (const text of entries(nights)) {
      const width = hand(text);
      if (x > area.x + yearWidth && x + width > area.x + area.w) {
        row++;
        x = area.x + yearWidth;
      }
      lines.push({ text, font: fonts.hand, size, x, y: area.y + row * leading });
      x += width + gap;
    }
  }
  const height = row * leading;
  if (height > area.h) return null;
  return { lines, rules: baselines(area, row, leading), height };
}

const datesAndCities = (nights: readonly StampItem[]) =>
  nights.map(({ date, city, name }) => `${monthDay(date)} ${city || name}`.trim());
const citiesOnly = (nights: readonly StampItem[]) => [...new Set(nights.map(({ city, name }) => city || name))];

/**
 * Tries the roomiest arrangement first: a table, two columns, then the dates or just the cities of each year.
 * No type is larger than `largest`.
 */
export function layoutNights(items: readonly StampItem[], area: Rect, measure: Measure, largest = Infinity): NightList {
  if (items.length === 0) return { lines: [], rules: [], height: 0 };
  const attempts = [
    (size: number) => table(items, area, 1, size, size === SMALLEST, measure),
    (size: number) => table(items, area, 2, size, size === SMALLEST, measure),
    (size: number) => paragraphs(items, area, size, measure, datesAndCities),
    (size: number) => paragraphs(items, area, size, measure, citiesOnly),
  ];
  for (const attempt of attempts) {
    for (const size of SIZES) {
      const list = size <= largest ? attempt(size) : null;
      if (list) return list;
    }
  }
  // Only with typed cities by the hundred.
  const years = [...new Set(items.map(({ date }) => date.slice(0, 4)))];
  const text = wrap(years.join("　"), area.w, (line) => measure(line, fonts.bold, SMALLEST));
  const rules = baselines(area, text.length, SMALLEST * LEADING);
  return {
    lines: text.map((line, i) => ({ text: line, font: fonts.bold, size: SMALLEST, x: area.x, y: rules[i]! })),
    rules,
    height: text.length * SMALLEST * LEADING,
  };
}
