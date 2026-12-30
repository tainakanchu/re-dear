import { formatDate } from "../lib/format.ts";
import type { SelectionItem } from "../lib/picker.ts";
import { text } from "../text.ts";

/** Instagram's limit, counted in UTF-16 units. */
export const CAPTION_LIMIT = 2200;

const HASHTAGS = "#甜約翰 #SweetJohn";

// A space after "#" keeps typed names from becoming hashtags, so the caption never has more than the two above.
const plain = (line: string) => line.replace(/([#＃])(?=[\p{L}\p{N}_])/gu, "$1 ");

const showLine = ({ date, city, name }: SelectionItem) =>
  plain([formatDate(date), city, name].filter(Boolean).join(" "));

/**
 * A list too long for one line per show
 * becomes the cities of each year, or just the years. It never says how many there are.
 * Shows that somebody could not go to stand apart, under words of their own.
 */
export function buildCaption(items: readonly SelectionItem[], missed: readonly SelectionItem[] = []): string {
  const { thanks, missed: heading, yearLine } = text.caption;
  const apart = missed.length > 0 ? [heading, ...missed.map(showLine)].join("\n") : "";
  const compose = (lines: string[]) => [thanks, lines.join("\n"), apart, HASHTAGS].filter(Boolean).join("\n\n");

  const full = compose(items.map(showLine));
  if (full.length <= CAPTION_LIMIT) return full;

  const years = new Map<number, Set<string>>();
  for (const { date, city } of items) {
    const year = Number(date.slice(0, 4));
    const cities = years.get(year) ?? new Set();
    if (city) cities.add(city);
    years.set(year, cities);
  }
  const sorted = [...years].sort(([a], [b]) => a - b);
  const byCity = compose(sorted.map(([year, cities]) => plain(yearLine(year, [...cities]))));
  return byCity.length <= CAPTION_LIMIT ? byCity : compose(sorted.map(([year]) => yearLine(year, [])));
}
