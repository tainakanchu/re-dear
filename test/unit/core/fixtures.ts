import type { Album, Show, Tour } from "../../../shared/types.ts";

export function show(date: string, tour: string, city: string, extra: Partial<Show> = {}): Show {
  return {
    id: `${date}-${city}`,
    date,
    tour,
    city,
    region: "TW",
    venue: "Hall",
    category: "oneman",
    confidence: "likely",
    sources: [{ url: "https://example.com", label: "x" }],
    ...extra,
  };
}

export const albums: Album[] = [
  { id: "a1", title: "First", year: 2017 },
  { id: "a2", title: "Second", year: 2022 },
];
export const albumById = new Map(albums.map((album) => [album.id, album]));

const tours: Tour[] = [
  { id: "winter", title: "Winter Walk", album: "a1", motif: "m", kind: "oneman" },
  { id: "spring", title: "Spring", album: "a2", motif: "m", kind: "oneman" },
  { id: "fest", title: "音樂祭", album: null, motif: "m", kind: "festival" },
  { id: "campus", title: "校園場", album: null, motif: "m", kind: "campus" },
];
export const tourById = new Map(tours.map((tour) => [tour.id, tour]));

export const schools = new Map([
  ["政治大學", "政大"],
  ["臺灣大學", "台大"],
  ["成功大學", "成大"],
  ["交通大學", "交大"],
  ["陽明交通大學", "陽明交大"],
]);

export const shows: Show[] = [
  show("2018-12-20", "winter", "台北"),
  show("2019-01-05", "winter", "廣州", { region: "CN" }),
  show("2019-03-02", "fest", "台北", { category: "festival", title: "浮現祭 2019", id: "fest-2019" }),
  show("2023-02-17", "spring", "西安", { region: "CN", venue: "星球工厂", with: ["toconoma"] }),
];

export const showById = new Map(shows.map((show) => [show.id, show]));
