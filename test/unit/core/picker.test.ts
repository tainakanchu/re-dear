import { describe, expect, it } from "vitest";
import {
  buildPicker,
  choose,
  doorCities,
  doorTours,
  doorYears,
  NO_FILTERS,
  selectionItems,
  type Filters,
  type PickerView,
  type RowGroup,
} from "../../../src/lib/picker.ts";
import { createShowMatcher, normalizeSearch } from "../../../src/lib/search.ts";
import type { OwnShow, Region } from "../../../shared/types.ts";
import { schools, show, showById, shows, tourById } from "./fixtures.ts";

const sources = { shows, tourById, schools };
const own: OwnShow[] = [
  { id: "own-b", date: "2023-02-17", title: "校園場", city: "台中", motif: "campus" },
  { id: "own-a", date: "2017-06-01", title: "Campus night", city: "", motif: "postbox" },
];
const ids = (query: string) => shows.filter(createShowMatcher(query, sources)).map((s) => s.id);

describe("search", () => {
  it("matches cities and venues in Traditional and Simplified forms", () => {
    for (const query of ["廣州", "广州"]) expect(ids(query)).toEqual(["2019-01-05-廣州"]);
    expect(ids("臺北")).toEqual(["2018-12-20-台北", "fest-2019"]);
    expect(ids("西安 工廠")).toEqual(["2023-02-17-西安"]);
    expect(ids("ＨＡＬＬ 2018")).toEqual(["2018-12-20-台北"]);
    expect(normalizeSearch("长庆乐约辉龙")).toBe(normalizeSearch("長慶樂約輝龍"));
  });

  it("matches tour, festival and guest names", () => {
    expect(ids("winter walk")).toHaveLength(2);
    expect(ids("浮现祭")).toEqual(["fest-2019"]);
    expect(ids("TOCONOMA")).toEqual(["2023-02-17-西安"]);
  });

  it("does without the punctuation of a name", () => {
    const slow = show("2017-05-12", "fest", "台北", { title: "慢。！著，《第二場》" });
    for (const query of ["慢著", "慢。！著", "慢!著第二場", "慢著、台北"]) {
      expect(createShowMatcher(query, sources)(slow), query).toBe(true);
    }
  });

  it("matches the country of a show abroad, whatever people call it", () => {
    for (const query of ["中國", "大陸", "中國大陸", "大陆"]) {
      expect(ids(query), query).toEqual(["2019-01-05-廣州", "2023-02-17-西安"]);
    }
    const bangkok = show("2024-05-05", "spring", "曼谷", { region: "TH" });
    expect(["泰國", "東南亞", "日本"].map((query) => createShowMatcher(query, sources)(bangkok))).toEqual([true, true, false]);
  });

  it("matches date fragments", () => {
    const months = ["2023", "2023.02", "2023.2", "2023/2", "2023-02", "2023年2月", "02月", "2月"];
    const days = ["2023.02.17", "2023.2.17", "2023/2/17", "20230217", "02.17", "2.17", "02/17", "2/17", "0217", "2月17日"];
    for (const query of [...months, ...days]) expect(ids(query), query).toEqual(["2023-02-17-西安"]);
    expect(ids("2023/3")).toEqual([]);
    expect(ids("廣州 2018")).toEqual([]);
  });

  it("goes on finding a date while it is typed", () => {
    for (let end = 4; end <= 10; end++) {
      const typed = "2019.03.02".slice(0, end);
      expect(ids(typed), typed).toContain("fest-2019");
    }
  });
});

const build = (filters: Partial<Filters> = {}, selected: string[] = []) =>
  buildPicker(sources, { ...NO_FILTERS, ...filters }, new Set(selected));
const shape = (view: PickerView) =>
  view.sections.map(({ door, years }) => [
    door,
    years.map((y) => [y.year, y.tours.flatMap((t) => t.shows).length, y.rows.flatMap((r) => r.shows).length]),
  ]);

/** A tour that goes on after New Year and abroad, a festival, and another tour. */
const touring = [
  show("2018-12-20", "winter", "台北"),
  show("2019-01-05", "winter", "高雄"),
  show("2019-01-08", "winter", "廣州", { region: "CN" }),
  show("2019-03-02", "fest", "台北", { category: "festival" }),
  show("2023-02-17", "spring", "台北"),
];

describe("picker", () => {
  it("lists one door at a time, grouped by year and tour", () => {
    expect(shape(build())).toEqual([["tw", [[2018, 1, 0], [2019, 0, 1]]]]);
    const abroad = build({ door: "abroad" });
    expect(shape(abroad)).toEqual([["abroad", [[2019, 1, 0], [2023, 1, 0]]]]);
    expect([abroad.spanning, abroad.matches]).toEqual([false, 2]);
  });

  it("keeps a tour and its select all inside the door", () => {
    expect(build().sections[0]?.years[0]?.tours[0]?.stops.map((s) => s.city)).toEqual(["台北"]);
  });

  it("lists a year, a city or both", () => {
    expect(shape(build({ year: 2019 }))).toEqual([["tw", [[2019, 0, 1]]]]);
    expect(shape(build({ city: "台北" }))).toEqual([["tw", [[2018, 1, 0], [2019, 0, 1]]]]);
    expect(shape(build({ door: "abroad", year: 2023, city: "西安" }))).toEqual([["abroad", [[2023, 1, 0]]]]);
    expect(shape(build({ door: "abroad", year: 2019, city: "西安" }))).toEqual([]);
  });

  it("searches both doors, whatever is chosen, current door first", () => {
    const view = build({ door: "abroad", year: 2023, city: "西安", query: "2018" });
    expect([view.spanning, shape(view)]).toEqual([true, [["tw", [[2018, 1, 0]]]]]);
    const both = build({ door: "abroad", tour: "spring", query: "winter" });
    expect([both.matches, both.sections.map((s) => s.door)]).toEqual([2, ["abroad", "tw"]]);
  });

  it("shows selected stamps from both doors, whatever is chosen", () => {
    const view = build({ year: 2018, onlySelected: true }, ["fest-2019", "2023-02-17-西安"]);
    expect([view.matches, view.sections.map((s) => s.door)]).toEqual([2, ["tw", "abroad"]]);
  });

  it("lists a tour again in every calendar year it touches, but as a whole when it was chosen", () => {
    const sheets = (filters: Partial<Filters>) => {
      const { sections } = buildPicker({ ...sources, shows: touring }, { ...NO_FILTERS, ...filters }, new Set());
      const years = sections.flatMap((section) => section.years);
      return years.flatMap(({ year, tours }) => tours.map(({ tour, stops }) => [year, tour.id, stops.length]));
    };
    expect(sheets({})).toEqual([[2018, "winter", 1], [2019, "winter", 1], [2023, "spring", 1]]);
    expect(sheets({ tour: "winter" })).toEqual([[null, "winter", 2]]);
  });
});

describe("choices", () => {
  /** The filters after one choice after the other, without what is still as in the beginning. */
  const after = (...choices: Partial<Filters>[]) => {
    const filters = choices.reduce<Filters>((before, choice) => choose(touring, before, choice), NO_FILTERS);
    return Object.fromEntries(Object.entries(filters).filter(([key, value]) => value !== NO_FILTERS[key as keyof Filters]));
  };

  it("go together as year and city, even if there is no show for both", () => {
    expect(after({ year: 2018 }, { city: "高雄" })).toEqual({ year: 2018, city: "高雄" });
    expect(after({ city: "高雄" }, { year: 2018 }, { year: 2019 })).toEqual({ year: 2019, city: "高雄" });
    expect(after({ year: 2018 }, { city: "高雄" }, { year: null })).toEqual({ city: "高雄" });
  });

  it("are either a tour or a year and a city", () => {
    expect(after({ year: 2018 }, { city: "台北" }, { tour: "winter" })).toEqual({ tour: "winter" });
    expect(after({ tour: "winter" }, { year: 2019 })).toEqual({ year: 2019 });
    expect(after({ tour: "winter" }, { city: "高雄" })).toEqual({ city: "高雄" });
    expect(after({ tour: "winter" }, { tour: null })).toEqual({});
  });

  it("go along through the other door if it has something for them, except for the city", () => {
    expect(after({ year: 2019 }, { city: "高雄" }, { door: "abroad" })).toEqual({ door: "abroad", year: 2019 });
    expect(after({ tour: "winter" }, { door: "abroad" })).toEqual({ door: "abroad", tour: "winter" });
    expect(after({ year: 2018 }, { door: "abroad" })).toEqual({ door: "abroad" });
    expect(after({ tour: "spring" }, { door: "abroad" })).toEqual({ door: "abroad" });
    expect(after({ city: "台北" }, { door: "tw" })).toEqual({ city: "台北" });
  });

  it("stay while something is searched for", () => {
    expect(after({ year: 2019 }, { query: "台北" }, { query: "" })).toEqual({ year: 2019 });
    expect(after({ tour: "winter" }, { onlySelected: true })).toEqual({ tour: "winter", onlySelected: true });
  });
});

describe("headline tours", () => {
  it("come with the years of their stops behind the door, the latest first", () => {
    const tours = (door: "tw" | "abroad") => doorTours(touring, tourById, door).map(({ tour, years }) => [tour.id, years]);
    expect(tours("tw")).toEqual([["spring", "2023"], ["winter", "2018–2019"]]);
    expect(tours("abroad")).toEqual([["winter", "2019"]]);
  });
});

describe("festivals and campus shows", () => {
  const festival = (date: string) => show(date, "fest", "台北", { category: "festival", title: "浮現祭" });
  const campus = (date: string) => show(date, "campus", "台南", { category: "campus", title: "校慶", venue: "成功大學" });
  const mixed = [
    campus("2019-01-04"),
    festival("2019-01-05"),
    show("2019-01-06", "winter", "台北"),
    campus("2020-01-04"),
    festival("2020-01-05"),
    campus("2020-01-06"),
    campus("2021-01-04"),
    show("2022-01-04", "winter", "台北"),
    campus("2022-01-05"),
  ];
  /** By year what is listed in rows, with a star where it cannot be folded away. */
  const rows = (filters: Partial<Filters> = {}, selected: string[] = []) => {
    const { sections } = buildPicker({ ...sources, shows: mixed }, { ...NO_FILTERS, ...filters }, new Set(selected));
    const years = sections.flatMap((section) => section.years);
    const line = ({ category, shows, alwaysOpen }: RowGroup) => `${category} ${shows.length}${alwaysOpen ? " *" : ""}`;
    return Object.fromEntries(years.map((group) => [group.year, group.rows.map(line)]));
  };

  it("have a line each, the festivals first, and stay folded unless a year has no tour", () => {
    expect(rows()).toEqual({
      2019: ["festival 1", "campus 1"],
      2020: ["festival 1 *", "campus 2"],
      2021: ["campus 1 *"],
      2022: ["campus 1"],
    });
  });

  it("are not taken for a tour", () => {
    const { sections } = buildPicker({ ...sources, shows: mixed }, NO_FILTERS, new Set());
    const tours = sections.flatMap(({ years }) => years.flatMap((group) => group.tours.map(({ tour }) => tour.id)));
    expect(tours).toEqual(["winter", "winter"]);
  });

  it("are all open in a year or a city that was chosen, for a search and among the selected", () => {
    expect(rows({ year: 2019 })).toEqual({ 2019: ["festival 1 *", "campus 1 *"] });
    expect(rows({ city: "台北" })).toEqual({ 2019: ["festival 1 *"], 2020: ["festival 1 *"], 2022: [] });
    expect(rows({ query: "2020" })).toEqual({ 2020: ["festival 1 *", "campus 2 *"] });
    expect(rows({ onlySelected: true }, ["2019-01-04-台南", "2019-01-06-台北"])).toEqual({ 2019: ["campus 1 *"] });
  });
});

describe("years and cities", () => {
  const at = (city: string, region: Region, times: number) =>
    Array.from({ length: times }, (_, i) => show(`2024-0${i + 1}-01`, "spring", city, { region }));
  const list = [
    ...at("台南", "TW", 1),
    ...at("台中", "TW", 3),
    ...at("台北", "TW", 4),
    ...at("東京", "JP", 1),
    ...at("北京", "CN", 3),
  ];

  it("lists every city behind a door, those with the most shows first", () => {
    expect(doorCities(list, "tw")).toEqual(["台北", "台中", "台南"]);
    expect(doorCities(list, "abroad")).toEqual(["北京", "東京"]);
  });

  it("lists the years that a door has shows in", () => {
    expect([doorYears(shows, "tw"), doorYears(shows, "abroad")]).toEqual([[2018, 2019], [2019, 2023]]);
  });
});

describe("own shows", () => {
  const view = (filters: Partial<typeof NO_FILTERS>) =>
    buildPicker(sources, { ...NO_FILTERS, ...filters }, new Set(), own);
  const found = (query: string) => view({ query }).own.map((s) => s.id);

  it("are listed oldest first behind either door", () => {
    for (const door of ["tw", "abroad"] as const) {
      expect(view({ door }).own.map((s) => s.id)).toEqual(["own-a", "own-b"]);
    }
  });

  it("match the query by name, city and date", () => {
    expect(found("campus")).toEqual(["own-a"]);
    expect(found("臺中")).toEqual(["own-b"]);
    expect(found("2017/6")).toEqual(["own-a"]);
    expect(found("廣州")).toEqual([]);
  });

  it("count as selected", () => {
    const only = view({ onlySelected: true });
    expect([only.sections, only.own.length, only.matches]).toEqual([[], 2, 2]);
  });

  it("join the listed shows in one list by date", () => {
    const items = selectionItems(
      { shows: ["2023-02-17-西安", "fest-2019", "gone"], own },
      { showById, tourById },
    );
    expect(items.map((i) => [i.id, i.city, i.name, i.region, i.tour?.id])).toEqual([
      ["own-a", "", "Campus night", undefined, undefined],
      ["fest-2019", "台北", "浮現祭 2019", "TW", "fest"],
      ["2023-02-17-西安", "西安", "Spring", "CN", "spring"],
      ["own-b", "台中", "校園場", undefined, undefined],
    ]);
  });

  it("go by the title of an evening before that of its tour", () => {
    const extra = show("2024-05-05", "spring", "台北", { id: "extra", title: "Spring 加場" });
    const [item] = selectionItems({ shows: ["extra"], own: [] }, { showById: new Map([["extra", extra]]), tourById });
    expect(item?.name).toBe("Spring 加場");
  });

  it("carry a show's own drawing", () => {
    const drawn = show("2024-05-05", "fest", "台北", { id: "drawn", category: "festival", motif: "fest-sea" });
    const items = selectionItems({ shows: ["drawn"], own: [] }, { showById: new Map([["drawn", drawn]]), tourById });
    expect(items[0]?.motif).toBe("fest-sea");
  });
});

describe("search without spaces", () => {
  const listed = [
    show("2023-02-19", "spring", "高雄"),
    show("2019-03-02", "fest", "台中", { category: "festival", title: "浮現祭 2019", id: "float" }),
    show("2024-12-08", "spring", "台北", { venue: "Legacy Taipei", title: "In Mind Tour" }),
    show("2025-05-05", "spring", "東京", { region: "JP" }),
  ];
  const found = (query: string) =>
    listed.filter(createShowMatcher(query, sources)).map(({ city }) => city);

  it.each([
    ["2023高雄", "高雄"],
    ["高雄2023", "高雄"],
    ["2023年高雄", "高雄"],
    ["台中浮現祭", "台中"],
    ["浮現祭2019", "台中"],
    ["台北legacy", "台北"],
    ["legacy台北", "台北"],
    ["12月台北", "台北"],
    ["inmind", "台北"],
    ["inmindtour", "台北"],
    ["日本", "東京"],
  ])("finds %s", (query, city) => expect(found(query)).toEqual([city]));

  it("does not cut numbers or Latin words apart, however long the query", () => {
    expect(found("2031")).toEqual([]);
    expect(found("lega taipei高雄")).toEqual([]);
    expect(found(`${"高雄".repeat(40)}無`)).toEqual([]);
  });
});

describe("search for campus shows", () => {
  const at = (venue: string, date: string, city: string) =>
    show(date, "campus", city, { id: venue, category: "campus", title: "校慶", venue });
  const listed = [
    at("政治大學", "2026-04-29", "台北"),
    at("臺灣大學", "2019-05-03", "台北"),
    at("成功大學", "2024-05-12", "台南"),
    at("交通大學", "2018-04-29", "新竹"),
    at("陽明交通大學", "2025-04-12", "新竹"),
    show("2019-05-03", "winter", "台北"),
  ];
  const found = (query: string) => listed.filter(createShowMatcher(query, sources)).map(({ venue }) => venue);

  it.each([
    ["政治大學", "政治大學"],
    ["政治大学", "政治大學"],
    ["政大", "政治大學"],
    ["台大", "臺灣大學"],
    ["臺大", "臺灣大學"],
    ["成功大學", "成功大學"],
    ["成大", "成功大學"],
    ["2019台大", "臺灣大學"],
    ["台大5月", "臺灣大學"],
    ["台北政大", "政治大學"],
    ["台南校慶", "成功大學"],
    ["2024/5/12", "成功大學"],
    ["國立成功大學", "成功大學"],
    ["国立政治大学", "政治大學"],
    ["2019臺灣大學", "臺灣大學"],
  ])("finds %s", (query, school) => expect(found(query)).toEqual([school]));

  it("does not take the name of a school apart", () => {
    const elsewhere = show("2017-10-14", "fest", "台中", { id: "elsewhere", title: "臺灣樂團潮", venue: "中興大學小禮堂" });
    const matches = createShowMatcher("台灣大學", sources);
    expect([...listed, elsewhere].filter(matches).map(({ venue }) => venue)).toEqual(["臺灣大學"]);
    // What is no name still is.
    expect(createShowMatcher("台中樂團潮", sources)(elsewhere)).toBe(true);
  });

  it("knows the school of an evening that was held outside by its title", () => {
    const outside = show("2017-12-02", "campus", "台北", { category: "campus", title: "政大之夜", venue: "Legacy Taipei" });
    for (const query of ["政治大學", "国立政治大学", "政大", "Legacy"]) {
      expect(createShowMatcher(query, sources)(outside), query).toBe(true);
    }
    expect(createShowMatcher("臺灣大學", sources)(outside)).toBe(false);
  });

  it("finds every school of a name, and all of them by what they are", () => {
    expect(found("交大")).toEqual(["交通大學", "陽明交通大學"]);
    expect(found("新竹")).toEqual(["交通大學", "陽明交通大學"]);
    for (const query of ["校園", "校園場"]) expect(found(query)).toHaveLength(5);
  });
});
