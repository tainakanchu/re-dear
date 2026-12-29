import { describe, expect, it } from "vitest";
import { cssFont, fonts, serifWidth } from "../../../src/art/fonts.ts";
import { motifs } from "../../../src/art/motifs.ts";
import { eventName, monthDay, stampScene, stampTilt, STAMP, type StampItem } from "../../../src/art/stamp.ts";
import type { TextShape } from "../../../src/art/scene.ts";
import { OWN_MOTIFS } from "../../../shared/types.ts";
import type { SelectionItem } from "../../../src/lib/picker.ts";
import { nights } from "./fixtures.ts";

const show: SelectionItem = {
  id: "2018-03-17-kaohsiung",
  date: "2018-03-17",
  city: "高雄",
  place: "LIVE WAREHOUSE",
  region: "TW",
  tour: { id: "t", title: "A Tour", album: null, motif: "rabbit", kind: "oneman" },
};
const festival: StampItem = {
  ...show,
  place: "貢寮國際海洋音樂祭 2023",
  tour: { title: "音樂祭", kind: "festival", motif: "fest-stage" },
};
const own: StampItem = { id: "own-1", date: "2023-11-25", city: "", place: "國立臺灣師範大學校慶演唱會與朋友們的夜晚聚" };

const texts = (item: StampItem, minText?: number): TextShape[] =>
  stampScene(item, "on", minText).shapes.filter((shape) => shape.kind === "text");
const words = (item: StampItem, minText?: number) => texts(item, minText).map(({ text }) => text);

const drawing = (item: StampItem) => {
  const picture = stampScene(item).shapes.find((shape) => shape.kind === "window");
  return Object.entries(motifs).find(([, { shapes }]) => picture?.shapes.at(-1) === shapes.at(-1))?.[0];
};

describe("stamp", () => {
  it("says where and when, with the year in the corner", () => {
    expect(words(show)).toEqual(["2018", "高雄", "2018.3.17"]);
  });

  it("carries the name of a festival or of an own show, without repeating the year", () => {
    expect(eventName(show)).toBeNull();
    expect(eventName(festival)).toBe("貢寮國際海洋音樂祭");
    expect(eventName({ ...show, tour: { title: "BiKN shibuya 2024", kind: "milestone", motif: "crossing" } })).toBe("BiKN shibuya");
    expect(eventName(own)).toBe(own.place);
    expect(words({ ...festival, place: "浮現祭 2021" })).toEqual(["2018", "浮現祭", "高雄 2018.3.17"]);
    expect(words({ ...own, place: "2019" })).toContain("2019");
  });

  it("gives a date no more precision than the visitor remembers", () => {
    const short = { ...own, city: "大阪", place: "学園祭ライブ" };
    expect(words({ ...short, date: "2019-05-04" })).toEqual(["2019", "学園祭ライブ", "大阪 2019.5.4"]);
    expect(words({ ...short, date: "2019-05" })).toEqual(["2019", "学園祭ライブ", "大阪 2019.5"]);
    expect(words({ ...short, date: "2019" })).toEqual(["2019", "学園祭ライブ", "大阪 2019"]);
    expect(words({ ...short, date: "2019-05", city: "" })).toEqual(["2019", "学園祭ライブ", "2019.5"]);
    expect(words({ ...short, date: "2019", city: "" })).toEqual(["2019", "学園祭ライブ", "2019"]);
    expect(["2019-12-04", "2019-12", "2019", ""].map(monthDay)).toEqual(["12.4", "12月", "", ""]);
  });

  it("ends a long name with the month alone, or with nothing at all", () => {
    const lines = (date: string) => words({ ...own, date }).slice(1).join("");
    expect(lines("2023-11-25")).toBe(`${own.place} 11.25`);
    expect(lines("2023-11")).toBe(`${own.place} 11月`);
    expect(lines("2023")).toBe(own.place);
    for (const date of ["2023-11-25", "2023-11", "2023"]) {
      for (const minText of [0, 11, 20]) for (const line of words({ ...own, date }, minText)) expect(line).toMatch(/^[^\s.].*[^\s.]$/u);
    }
  });

  it("keeps every line inside the stamp, whatever the name", () => {
    const names = ["祭", own.place, "Golden Melody Showcase", "Supercalifragilisticexpi", "WWWWWWWWWWWWWWWWWWWWWWWW"];
    const cities = ["高雄", "烏魯木齊", "", "一二三四五六七八九十"];
    for (const place of names) {
      for (const city of cities) {
        for (const minText of [0, 10, 14, 15, 40]) {
          for (const { text, x, y, size, align } of texts({ ...own, place, city }, minText)) {
            const width = serifWidth(text) * size;
            const left = align === "end" ? x - width : x;
            expect(left).toBeGreaterThanOrEqual(8);
            expect(left + width).toBeLessThanOrEqual(82.01);
            expect(y).toBeLessThan(STAMP.height - 5);
            expect(size).toBeGreaterThan(2.5);
          }
        }
      }
    }
  });

  it("gives a small stamp a larger, shorter caption", () => {
    expect(texts(show, 12).every(({ size, text }) => text === "2018" || size >= 12)).toBe(true);
    expect(words(show, 20)).toEqual(["高雄"]);
    expect(texts(show, 20)[0]?.size).toBeGreaterThanOrEqual(20);
    // Without a city the name takes its place, in one line or in several, whichever is larger.
    expect(words({ ...own, place: "尾牙" }, 20)).toEqual(["尾牙"]);
    expect(words({ ...own, place: "夜市旁的小舞台" }, 20)).toEqual(["夜市旁的", "小舞台"]);
    expect(words(own, 20).join("")).toBe(own.place);
  });

  it("takes the drawing of the show, then of the tour, then the letter box", () => {
    expect(drawing(show)).toBe("rabbit");
    expect(drawing({ ...show, motif: "paixiao" })).toBe("paixiao");
    expect(drawing(own)).toBe("postbox");
    for (const motif of OWN_MOTIFS) expect(drawing({ ...own, motif })).toBe(motif);
  });

  it("leaves an empty place without paper, shadow or year", () => {
    const kinds = stampScene(show, "slot").shapes.map(({ kind }) => kind);
    expect(kinds.filter((kind) => kind === "text")).toHaveLength(2);
    expect(stampScene(show, "slot").shapes).not.toContain(stampScene(show).shapes[0]);
  });

  it("always leans the same way, and only a little", () => {
    const tilts = nights(200).map(({ id }) => stampTilt(id));
    expect(tilts).toEqual(nights(200).map(({ id }) => stampTilt(id)));
    expect(Math.max(...tilts.map(Math.abs))).toBeLessThanOrEqual(3);
    expect(new Set(tilts.map(Math.sign)).size).toBe(2);
    expect(new Set(tilts.map((tilt) => tilt.toFixed(2))).size).toBeGreaterThan(100);
  });
});

describe("fonts", () => {
  it("are named in CSS order", () => {
    expect(cssFont(fonts.bold, 12)).toMatch(/^700 12px "Noto Serif TC"/);
  });
});
