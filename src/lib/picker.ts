import type { Album, OwnShow, Region, Show, Tour } from "../../shared/types.ts";
import { text } from "../text.ts";
import { ABROAD_AREAS, createOwnShowMatcher, createShowMatcher, type SearchSources } from "./search.ts";

/** The two ways into the list: shows in Taiwan, and shows outside Taiwan. */
export const DOORS = ["tw", "abroad"] as const;
export type Door = (typeof DOORS)[number];

const { areas, otherCities } = text.picker;

/** A Taiwan city with fewer shows than this has no chip of its own. */
const CITY_CHIP_MIN = 3;

export interface Filters {
  query: string;
  door: Door;
  /** An entry of `doorAreas` for this door; null is all of them. */
  area: string | null;
  onlySelected: boolean;
}

export const NO_FILTERS: Filters = { query: "", door: "tw", area: null, onlySelected: false };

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
  year: number;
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
  /** Taiwan shows that pass the filters but are folded away because they predate the chosen album. */
  earlier: number;
  /** The visitor's own shows that match the query, oldest first. */
  own: OwnShow[];
  /** Shows listed in `sections` and `own`. */
  matches: number;
}

export interface PickerSources extends SearchSources {
  shows: readonly Show[];
  albumById: ReadonlyMap<string, Album>;
}

const byDate = (a: Show, b: Show) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id);

const doorOf = (region: Region): Door => (region === "TW" ? "tw" : "abroad");

function tally(values: readonly string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return counts;
}

const busiestFirst = (counts: ReadonlyMap<string, number>) =>
  [...counts].sort(([, a], [, b]) => b - a).map(([label]) => label);

/**
 * The area chips of a door as ready labels, in order: cities in Taiwan, places outside it.
 * Only areas with shows are listed, the busiest first, but Japan leads and 其他 comes last.
 */
export function doorAreas(shows: readonly Show[], door: Door): string[] {
  const inDoor = shows.filter((show) => doorOf(show.region) === door);
  if (door === "tw") {
    const counts = tally(inDoor.map((show) => show.city));
    const chips = busiestFirst(counts).filter((city) => (counts.get(city) ?? 0) >= CITY_CHIP_MIN);
    return chips.length < counts.size ? [...chips, otherCities] : chips;
  }
  const present = new Set(inDoor.map((show) => show.region));
  const counts = tally(inDoor.flatMap((show) => (show.region === "TW" ? [] : [ABROAD_AREAS[show.region]])));
  // Seeded in table order so that ties do not depend on the order of the data.
  const ordered = new Map<string, number>();
  for (const [region, label] of Object.entries(ABROAD_AREAS)) {
    if (present.has(region as Region)) ordered.set(label, counts.get(label) ?? 0);
  }
  const rank = (label: string) => (label === areas.JP ? 0 : label === areas.OTHER ? 2 : 1);
  return busiestFirst(ordered).sort((a, b) => rank(a) - rank(b));
}

function areaMatcher(shows: readonly Show[], door: Door, area: string | null): (show: Show) => boolean {
  if (area === null) return () => true;
  if (door === "abroad") return (show) => show.region !== "TW" && ABROAD_AREAS[show.region] === area;
  if (area !== otherCities) return (show) => show.city === area;
  const chips = new Set(doorAreas(shows, "tw"));
  return (show) => !chips.has(show.city);
}

/** The date from which shows belong to an album's era; null shows everything. */
export function eraStart(album: string | null, albumById: ReadonlyMap<string, Album>): string | null {
  const year = album === null ? undefined : albumById.get(album)?.year;
  return year ? `${year}-01-01` : null;
}

const hasShows = ({ shows }: { shows: readonly Show[] }) => shows.length > 0;

/** People jump to a year, so a tour is listed again in every calendar year it touches. */
function groupByYear(shows: readonly Show[], tourById: ReadonlyMap<string, Tour>): YearGroup[] {
  const years = new Map<number, YearGroup>();
  for (const show of [...shows].sort(byDate)) {
    const year = Number(show.date.slice(0, 4));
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
 * What the picker lists: the shows behind `filters.door`. `era` is an album id and folds only the
 * Taiwan door; pass null to unfold. Searching and "only selected" look through both doors, every
 * area and every year, so nothing is hidden by where the visitor happens to be.
 */
export function buildPicker(
  sources: PickerSources,
  filters: Filters,
  selected: ReadonlySet<string>,
  era: string | null,
  ownShows: readonly OwnShow[] = [],
): PickerView {
  const spanning = filters.query.trim() !== "" || filters.onlySelected;
  const matchesQuery = createShowMatcher(filters.query, sources);
  const inArea = spanning ? () => true : areaMatcher(sources.shows, filters.door, filters.area);
  const start = spanning ? null : eraStart(era, sources.albumById);
  // The current door comes first.
  const doors = spanning ? [...DOORS].sort((door) => (door === filters.door ? -1 : 1)) : [filters.door];

  let earlier = 0;
  let matches = 0;
  const sections = doors.map((door): DoorSection => {
    const visible = (show: Show) => {
      if (!inArea(show) || (filters.onlySelected && !selected.has(show.id)) || !matchesQuery(show)) return false;
      if (door === "tw" && start !== null && show.date < start) {
        earlier++;
        return false;
      }
      matches++;
      return true;
    };
    const behind = sources.shows.filter((show) => doorOf(show.region) === door);
    const years = groupByYear(behind, sources.tourById)
      .map((group) => {
        const tours = group.tours.map((sheet) => ({ ...sheet, shows: sheet.stops.filter(visible) })).filter(hasShows);
        const rows = group.rows
          .map(({ category, shows }) => ({ category, shows: shows.filter(visible) }))
          .filter(hasShows)
          // Folded lines alone would look as if there was nothing to pick in this year.
          .map((listed, i) => ({ ...listed, alwaysOpen: spanning || (i === 0 && tours.length === 0) }));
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
    earlier,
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
