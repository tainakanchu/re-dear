import type { OwnShow, Region, Show, Tour } from "../../shared/types.ts";
import { createOwnShowMatcher, createShowMatcher, type SearchSources } from "./search.ts";

/** The two ways into the list: shows in Taiwan, and shows outside Taiwan. */
export const DOORS = ["tw", "abroad"] as const;
export type Door = (typeof DOORS)[number];

export interface Filters {
  query: string;
  door: Door;
  /** For these three, null is all of them. */
  year: number | null;
  city: string | null;
  /** The id of a tour, which goes with neither a year nor a city. */
  tour: string | null;
  onlySelected: boolean;
}

export const NO_FILTERS: Filters = { query: "", door: "tw", year: null, city: null, tour: null, onlySelected: false };

export interface TourSheet {
  /** Unique among sheets; usable as a React key. */
  key: string;
  tour: Tour;
  /** Stops that pass the filters, oldest first. */
  shows: Show[];
  /** Every stop behind this door, for select all. */
  stops: Show[];
}

/** What a year lists in rows after its tours, in this order. */
const IN_ROWS = ["festival", "campus"] as const;

/** Shows of one kind, below a line that folds them away. */
export interface RowGroup {
  category: (typeof IN_ROWS)[number];
  /** Those that pass the filters, oldest first. */
  shows: Show[];
  /** They cannot be folded away; otherwise they are until somebody unfolds them. */
  alwaysOpen: boolean;
}

export interface YearGroup {
  /** Null for a chosen tour, which is listed as a whole. */
  year: number | null;
  tours: TourSheet[];
  rows: RowGroup[];
}

export interface DoorSection {
  door: Door;
  years: YearGroup[];
}

export interface PickerView {
  /** Only doors with something to list, so at most one unless `spanning`. */
  sections: DoorSection[];
  /** A search or "only selected" is looking behind both doors, so label each section. */
  spanning: boolean;
  /** The visitor's own shows that match the query, oldest first. */
  own: OwnShow[];
  /** Shows listed in `sections` and `own`. */
  matches: number;
}

export interface PickerSources extends SearchSources {
  shows: readonly Show[];
}

const byDate = (a: Show, b: Show) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id);

const doorOf = ({ region }: Show): Door => (region === "TW" ? "tw" : "abroad");
const yearOf = ({ date }: Show): number => Number(date.slice(0, 4));

/** The years with shows behind a door, oldest first. */
export function doorYears(shows: readonly Show[], door: Door): number[] {
  return [...new Set(shows.filter((show) => doorOf(show) === door).map(yearOf))].sort((a, b) => a - b);
}

/** The cities behind a door, those with the most shows first. */
export function doorCities(shows: readonly Show[], door: Door): string[] {
  const counts = new Map<string, number>();
  for (const show of shows) if (doorOf(show) === door) counts.set(show.city, (counts.get(show.city) ?? 0) + 1);
  return [...counts].sort(([, a], [, b]) => b - a).map(([city]) => city);
}

/** The headline tours with stops behind a door, the latest first, and when these stops were, such as 2025–2026. */
export function doorTours(
  shows: readonly Show[],
  tourById: ReadonlyMap<string, Tour>,
  door: Door,
): { tour: Tour; years: string }[] {
  const firstAndLast = new Map<Tour, [number, number]>();
  for (const show of [...shows].sort(byDate)) {
    const tour = tourById.get(show.tour);
    if (tour?.kind !== "oneman" || doorOf(show) !== door) continue;
    const year = yearOf(show);
    firstAndLast.set(tour, [firstAndLast.get(tour)?.[0] ?? year, year]);
  }
  return [...firstAndLast].reverse().map(([tour, years]) => ({ tour, years: [...new Set(years)].join("–") }));
}

function choiceMatcher({ door, year, city, tour }: Filters): (show: Show) => boolean {
  return (show) =>
    doorOf(show) === door &&
    (year === null || yearOf(show) === year) &&
    (city === null || show.city === city) &&
    (tour === null || show.tour === tour);
}

/**
 * The filters after a choice. A year and a city go together; a tour takes the place of both, and they take its place.
 * The other door has cities of its own. A year or a tour goes along to it if anything of it is there.
 */
export function choose(shows: readonly Show[], filters: Filters, patch: Partial<Filters>): Filters {
  const next = {
    ...filters,
    ...(patch.tour && { year: null, city: null }),
    ...((patch.year || patch.city) && { tour: null }),
    ...patch,
  };
  if (next.door === filters.door) return next;
  const there = { ...next, city: null };
  return shows.some(choiceMatcher(there)) ? there : { ...there, year: null, tour: null };
}

const hasShows = ({ shows }: { shows: readonly Show[] }) => shows.length > 0;

/** People look for a year, so a tour is listed again in every calendar year it touches, unless it is all there is. */
function groupByYear(shows: readonly Show[], tourById: ReadonlyMap<string, Tour>, whole: boolean): YearGroup[] {
  const years = new Map<number | null, YearGroup>();
  for (const show of [...shows].sort(byDate)) {
    const year = whole ? null : yearOf(show);
    const group = years.get(year) ?? {
      year,
      tours: [],
      rows: IN_ROWS.map((category) => ({ category, shows: [], alwaysOpen: false })),
    };
    years.set(year, group);
    const rows = group.rows.find(({ category }) => category === show.category);
    if (rows) {
      rows.shows.push(show);
      continue;
    }
    const tour = tourById.get(show.tour);
    if (!tour) continue;
    const sheet = group.tours.find((other) => other.tour === tour);
    if (sheet) sheet.stops.push(show);
    else group.tours.push({ key: `${tour.id}:${year}`, tour, shows: [], stops: [show] });
  }
  return [...years.values()];
}

/**
 * What the picker lists: the shows behind `filters.door` that fit the year and the city, or the tour. Searching
 * and "only selected" look through both doors, every city and every year, so nothing is hidden by where the
 * visitor happens to be.
 */
export function buildPicker(
  sources: PickerSources,
  filters: Filters,
  selected: ReadonlySet<string>,
  ownShows: readonly OwnShow[] = [],
): PickerView {
  const spanning = filters.query.trim() !== "" || filters.onlySelected;
  const matchesQuery = createShowMatcher(filters.query, sources);
  const fitsChoice = spanning ? () => true : choiceMatcher(filters);
  const narrowed = spanning || filters.year !== null || filters.city !== null;
  // The current door comes first.
  const doors = spanning ? [...DOORS].sort((door) => (door === filters.door ? -1 : 1)) : [filters.door];

  let matches = 0;
  const sections = doors.map((door): DoorSection => {
    const visible = (show: Show) => {
      if (!fitsChoice(show) || (filters.onlySelected && !selected.has(show.id)) || !matchesQuery(show)) return false;
      matches++;
      return true;
    };
    const behind = sources.shows.filter((show) => doorOf(show) === door);
    const years = groupByYear(behind, sources.tourById, !spanning && filters.tour !== null)
      .map((group) => {
        const tours = group.tours.map((sheet) => ({ ...sheet, shows: sheet.stops.filter(visible) })).filter(hasShows);
        const rows = group.rows
          .map(({ category, shows }) => ({ category, shows: shows.filter(visible) }))
          .filter(hasShows)
          // What was asked for is there in full. In the whole list, folded lines alone would look as if there was
          // nothing to pick in this year.
          .map((listed, i) => ({ ...listed, alwaysOpen: narrowed || (i === 0 && tours.length === 0) }));
        return { year: group.year, tours, rows };
      })
      .filter((group) => group.tours.length > 0 || group.rows.length > 0);
    return { door, years };
  });

  // Own shows are selected by definition and belong to neither door, so only the query applies.
  const own = ownShows.filter(createOwnShowMatcher(filters.query)).sort((a, b) => a.date.localeCompare(b.date));

  return {
    sections: sections.filter((section) => section.years.length > 0),
    spanning,
    own,
    matches: matches + own.length,
  };
}

export interface SelectionItem {
  id: string;
  date: string;
  /** An own show's city is as typed and may be empty. */
  city: string;
  /** Of the tour, the festival or the evening, or an own show's title. */
  name: string;
  /** Absent for own shows, as is `tour`. */
  region?: Region;
  tour?: Tour;
  /** Set when the show has its own drawing. */
  motif?: string;
}

export interface SelectionSources {
  showById: ReadonlyMap<string, Show>;
  tourById: ReadonlyMap<string, Tour>;
}

/** Everything selected as one list, oldest first. Ids this build does not know are left out. */
export function selectionItems(
  selection: { shows: readonly string[]; own: readonly OwnShow[] },
  sources: SelectionSources,
): SelectionItem[] {
  const listed = selection.shows
    .flatMap((id) => sources.showById.get(id) ?? [])
    .sort(byDate)
    .map((show): SelectionItem => {
      const tour = sources.tourById.get(show.tour);
      return {
        id: show.id,
        date: show.date,
        city: show.city,
        name: show.title ?? tour?.title ?? show.venue,
        region: show.region,
        ...(tour && { tour }),
        ...(show.motif !== undefined && { motif: show.motif }),
      };
    });
  const own = selection.own.map(({ id, date, city, title, motif }): SelectionItem => ({ id, date, city, name: title, motif }));
  return [...listed, ...own].sort((a, b) => a.date.localeCompare(b.date));
}
