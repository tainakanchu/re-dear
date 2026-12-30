import { describe, expect, it, vi } from "vitest";
import type { Category, Show } from "../../../shared/types.ts";
import type { StampItem } from "../../../src/art/stamp.ts";

vi.stubGlobal("window", new EventTarget());
const { fullName, schoolOf, showName } = await import("../../../src/ui/shows.ts");

describe("what a show goes by", () => {
  const night: StampItem = { id: "x", date: "2019-05-03", city: "台北", name: "草地音樂會 2019" };
  const of = (kind: Category) => showName({ ...night, tour: { title: "Spring", kind, motif: "m" } });

  it("is the city for a stop of a tour or a series, and its name for everything else", () => {
    expect([of("oneman"), of("coheadline")]).toEqual(["台北", "台北"]);
    expect([of("milestone"), of("festival"), of("campus")]).toEqual(["草地音樂會", "草地音樂會", "草地音樂會"]);
    expect(showName(night)).toBe("草地音樂會");
  });

  it("begins with the tour where nothing around it tells of one", () => {
    const tour = { title: "Middle of Spring", short: "Spring", kind: "oneman", motif: "m" } as const;
    expect(fullName({ ...night, name: tour.title, tour })).toBe("Spring 台北");
    expect(fullName(night)).toBe("草地音樂會");
  });
});

describe("the school of a show", () => {
  const at = (venue: string, category: Category) => schoolOf({ venue, category } as Show);

  it("is what people call it, and nothing for a hall outside or another kind of show", () => {
    expect(at("政治大學", "campus")).toBe("政大");
    expect([at("Legacy Taipei", "campus"), at("政治大學", "festival")]).toEqual([undefined, undefined]);
  });
});
