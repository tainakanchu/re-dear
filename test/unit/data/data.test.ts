import { describe, expect, it } from "vitest";
import { schools, shows, tourById, tours } from "../../../shared/data.ts";
import { OWN_DATES } from "../../../src/lib/own.ts";
import { normalizeSearch } from "../../../src/lib/search.ts";
import published from "./published.json";

// Importing shared/data.ts already rejects wrong shapes, empty strings and non-https sources.
const duplicates = <T>(values: T[]) => values.filter((value, i) => values.indexOf(value) !== i);

describe("data files", () => {
  it("has unique ids", () => {
    expect(duplicates(shows.map((show) => show.id))).toEqual([]);
    expect(duplicates(tours.map((tour) => tour.id))).toEqual([]);
  });

  // Phones remember stamps by id: when a date is corrected, the id stays as it is.
  it("keeps every id that has been published", () => {
    const ids = new Set(shows.map((show) => show.id));
    expect(published.filter((id) => !ids.has(id))).toEqual([]);
  });

  it("lists shows by date within the ten years", () => {
    const dates = shows.map((show) => show.date);
    expect(dates).toEqual(dates.toSorted());
    expect(dates.filter((date) => date < OWN_DATES.min || date > OWN_DATES.max)).toEqual([]);
  });

  it("only refers to tours that exist", () => {
    expect(shows.filter((show) => !tourById.has(show.tour)).map((show) => show.id)).toEqual([]);
  });

  it("shortens names only to make them shorter", () => {
    expect(tours.filter(({ title, short }) => short !== undefined && short.length >= title.length).map(({ id }) => id)).toEqual([]);
  });

  // Their names are what people choose from.
  it("names every city in Chinese and always in the same way", () => {
    const cities = [...new Set(shows.map((show) => show.city))];
    expect(cities.filter((city) => !/^\p{Script=Han}+$/u.test(city))).toEqual([]);
    expect(duplicates(cities.map(normalizeSearch))).toEqual([]);
  });

  it.each(["festival", "campus"])("agrees on what is a %s show, which has a name of its own", (kind) => {
    const mismatched = shows.filter((show) => (show.category === kind) !== (tourById.get(show.tour)?.kind === kind));
    expect(mismatched.map((show) => show.id)).toEqual([]);
    expect(shows.filter((show) => show.category === kind && !show.title).map((show) => show.id)).toEqual([]);
  });

  it("knows what people call every school where a campus show was", () => {
    /** Outside, for an evening of one or several schools. */
    const halls = ["角落文創展演空間", "Legacy Taipei"];
    const unknown = shows.filter(
      ({ category, venue }) => category === "campus" && !schools.has(venue) && !halls.includes(venue),
    );
    expect(unknown.map(({ id, venue }) => `${id} ${venue}`)).toEqual([]);
    expect([...schools.keys()].filter((name) => /^[國私]立/.test(name))).toEqual([]);
  });
});
