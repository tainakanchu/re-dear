/** The hand-edited lists, checked once on load. */
import * as z from "zod/mini";
import schoolsJson from "../data/schools.json";
import showsJson from "../data/shows.json";
import toursJson from "../data/tours.json";
import type { Show, Tour } from "./types.ts";

const word = z.string().check(z.trim(), z.minLength(1));
const day = z.iso.date();
const category = z.enum(["oneman", "coheadline", "milestone", "festival", "campus"]);

const showSchema: z.ZodMiniType<Show> = z.strictObject({
  id: word,
  date: day,
  tour: word,
  title: z.optional(word),
  city: word,
  region: z.enum(["TW", "CN", "HK", "MO", "JP", "KR", "SG", "MY", "TH", "OTHER", "ONLINE"]),
  venue: word,
  category,
  motif: z.optional(word),
  with: z.optional(z.array(word)),
  note: z.optional(word),
  confidence: z.enum(["confirmed", "likely"]),
  sources: z.array(z.strictObject({ url: z.url({ protocol: /^https$/ }), label: word })).check(z.minLength(1)),
});

const tourSchema: z.ZodMiniType<Tour> = z.strictObject({
  id: word,
  title: word,
  short: z.optional(word),
  subtitle: z.optional(word),
  motif: word,
  kind: category,
});

export const shows: readonly Show[] = z.array(showSchema).parse(showsJson);
export const tours: readonly Tour[] = z.array(tourSchema).parse(toursJson);

export const showById: ReadonlyMap<string, Show> = new Map(shows.map((show) => [show.id, show]));
export const tourById: ReadonlyMap<string, Tour> = new Map(tours.map((tour) => [tour.id, tour]));

/** What people call a school, by its official name. */
export const schools: ReadonlyMap<string, string> = new Map(Object.entries(z.record(word, word).parse(schoolsJson)));
