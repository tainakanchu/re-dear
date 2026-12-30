import { describe, expect, it } from "vitest";
import { albumById, albums, shows, tourById, tours } from "../../../shared/data.ts";
import { OWN_DATES } from "../../../src/lib/own.ts";
import published from "./published.json";

// Importing shared/data.ts already rejects wrong shapes, empty strings and non-https sources.
const duplicates = <T>(values: T[]) => values.filter((value, i) => values.indexOf(value) !== i);

describe("data files", () => {
  it("has unique ids", () => {
    expect(duplicates(shows.map((show) => show.id))).toEqual([]);
    expect(duplicates(tours.map((tour) => tour.id))).toEqual([]);
    expect(duplicates(albums.map((album) => album.id))).toEqual([]);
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

  it("only refers to tours and albums that exist", () => {
    expect(shows.filter((show) => !tourById.has(show.tour)).map((show) => show.id)).toEqual([]);
    expect(tours.filter((tour) => tour.album !== null && !albumById.has(tour.album)).map((tour) => tour.id)).toEqual([]);
  });

  it("shortens names only to make them shorter", () => {
    expect(tours.filter(({ title, short }) => short !== undefined && short.length >= title.length).map(({ id }) => id)).toEqual([]);
  });

  it("names every city in Chinese", () => {
    expect(shows.filter((show) => !/^\p{Script=Han}+$/u.test(show.city)).map((show) => show.id)).toEqual([]);
  });

  it("agrees on what is a festival", () => {
    const mismatched = shows.filter(
      (show) => (show.category === "festival") !== (tourById.get(show.tour)?.kind === "festival"),
    );
    expect(mismatched.map((show) => show.id)).toEqual([]);
  });
});
