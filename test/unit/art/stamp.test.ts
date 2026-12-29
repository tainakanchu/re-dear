import { describe, expect, it } from "vitest";
import { cssFont, fonts, serifWidth } from "../../../src/art/fonts.ts";
import { motifs } from "../../../src/art/motifs.ts";
import { showById, tourById } from "../../../shared/data.ts";
import { monthDay, stampName, stampScene, stampTilt, STAMP, type StampItem } from "../../../src/art/stamp.ts";
import type { TextShape } from "../../../src/art/scene.ts";
import { OWN_MOTIFS } from "../../../shared/types.ts";
import { selectionItems, type SelectionItem } from "../../../src/lib/picker.ts";
import { nights } from "./fixtures.ts";

const show: SelectionItem = {
  id: "2018-03-17-kaohsiung",
  date: "2018-03-17",
  city: "高雄",
  name: "Nice to Meet You Again",
  region: "TW",
  tour: { id: "t", title: "Nice to Meet You Again", album: null, motif: "rabbit", kind: "oneman" },
};
const festival: StampItem = {
  ...show,
  name: "貢寮國際海洋音樂祭 2023",
  tour: { title: "音樂祭", kind: "festival", motif: "fest-stage" },
};
const own: StampItem = { id: "own-1", date: "2023-11-25", city: "", name: "國立臺灣師範大學校慶演唱會與朋友們的夜晚聚" };

/** Widths on the image of a single stamp, of nine, of thirty and of a hundred. */
const [LARGE, NINE, THIRTY, HUNDRED] = [660, 238, 159, 101];
/** The narrowest stamp that carries a name. */
const NARROW = 149;

const texts = (item: StampItem, width?: number): TextShape[] =>
  stampScene(item, "on", width).shapes.filter((shape) => shape.kind === "text");
/** Without the year in the corner. */
const words = (item: StampItem, width?: number) =>
  texts(item, width).filter(({ align }) => align !== "end").map(({ text }) => text);

const drawing = (item: StampItem) => {
  const picture = stampScene(item).shapes.find((shape) => shape.kind === "window");
  return Object.entries(motifs).find(([, { shapes }]) => picture?.shapes.at(-1) === shapes.at(-1))?.[0];
};

describe("stamp", () => {
  it("says what, where and when, whatever kind of show it is", () => {
    expect(texts(show).map(({ text }) => text)).toEqual(["2018", "Nice to Meet", "You Again", "高雄 2018.3.17"]);
    expect(words({ ...show, name: "In Mind" })).toEqual(["In Mind", "高雄 2018.3.17"]);
    expect(words(festival)).toEqual(["貢寮國際海洋", "音樂祭", "高雄 2018.3.17"]);
    expect(words({ ...own, name: "尾牙", city: "台中" })).toEqual(["尾牙", "台中 2023.11.25"]);
  });

  it("uses the short name of a tour, but not for an evening with a title of its own", () => {
    const tour = { title: "Middle of a Two-way Street", short: "Two-way Street", kind: "oneman", motif: "road" } as const;
    expect(stampName({ ...show, name: tour.title, tour })).toBe("Two-way Street");
    expect(stampName({ ...show, name: "Two-way Street 加場", tour })).toBe("Two-way Street 加場");
  });

  it("does not repeat the year of a festival", () => {
    expect(stampName(festival)).toBe("貢寮國際海洋音樂祭");
    expect(stampName({ ...own, name: "浮現祭 2021" })).toBe("浮現祭");
    expect(stampName({ ...own, name: "2019" })).toBe("2019");
  });

  it("gives a date no more precision than the visitor remembers", () => {
    const short = { ...own, name: "学園祭ライブ" };
    expect(words({ ...short, city: "大阪", date: "2019-05-04" }).at(-1)).toBe("大阪 2019.5.4");
    expect(words({ ...short, city: "大阪", date: "2019-05" }).at(-1)).toBe("大阪 2019.5");
    expect(words({ ...short, city: "大阪", date: "2019" }).at(-1)).toBe("大阪 2019");
    expect(words({ ...short, date: "2019-05" }).at(-1)).toBe("2019.5");
    expect(words({ ...short, date: "2019" }).at(-1)).toBe("2019");
    expect(["2019-12-04", "2019-12", "2019", ""].map(monthDay)).toEqual(["12.4", "12月", "", ""]);
    // Beside a long city the year has to do with the corner of the picture.
    expect([NINE, NARROW].map((width) => words({ ...show, city: "烏魯木齊" }, width).at(-1))).toEqual(["烏魯木齊 2018.3.17", "烏魯木齊 3.17"]);
  });

  it("decides by its width what it says, not by its name", () => {
    for (const item of [show, festival, { ...own, city: "台中" }, { ...show, name: "祭" }]) {
      for (const width of [LARGE, NINE, THIRTY]) {
        expect(words(item, width).at(-1), item.name).toMatch(/^.. \d{4}\.\d+\.\d+$/);
        expect(words(item, width).length, item.name).toBeGreaterThan(1);
      }
      expect(words(item, HUNDRED)).toEqual([item.city]);
    }
    expect(texts(show, HUNDRED)[0]!.size * (HUNDRED / STAMP.width)).toBeGreaterThan(25);
  });

  it("has room for the name of every show in the list, in two lines at most", () => {
    const items = selectionItems({ shows: [...showById.keys()], own: [] }, { showById, tourById });
    for (const item of items) {
      const lines = words(item, NARROW);
      // A name that is cut here needs a `short` one in tours.json.
      expect(lines.join(""), item.name).not.toContain("…");
      expect(lines.length, item.name).toBeLessThanOrEqual(3);
    }
  });

  it("cuts only the end of a name, and only on a small stamp", () => {
    expect(words(own, LARGE)).toEqual(["國立臺灣師範大學校慶", "演唱會與朋友們的夜晚聚", "2023.11.25"]);
    const [first, second] = words(own, THIRTY);
    expect(own.name.startsWith(first!)).toBe(true);
    expect(second).toMatch(/…$/);
    // Without a city the name takes its place on the smallest ones.
    expect(words({ ...own, name: "夜市旁的小舞台" }, HUNDRED)).toEqual(["夜市旁的", "小舞台"]);
  });

  it("keeps every line inside the stamp, whatever the name", () => {
    const names = ["祭", own.name, "Golden Melody Showcase", "Supercalifragilisticexpi", "WWWWWWWWWWWWWWWWWWWWWWWW"];
    const cities = ["高雄", "烏魯木齊", "", "一二三四五六七八九十"];
    for (const name of names) {
      for (const city of cities) {
        for (const width of [Infinity, LARGE, NINE, THIRTY, HUNDRED, 40]) {
          const lines = texts({ ...own, name, city }, width);
          for (const { text, x, y, size, align } of lines) {
            const long = serifWidth(text) * size;
            const left = align === "end" ? x - long : x;
            expect(left).toBeGreaterThanOrEqual(8);
            expect(left + long, `${text} at ${width}`).toBeLessThanOrEqual(82.2);
            expect(y).toBeLessThan(STAMP.height - 5);
          }
          // Below the picture, and each line below the last one.
          const below = lines.filter(({ align }) => align !== "end");
          expect(below[0]!.y - below[0]!.size * 0.86).toBeGreaterThan(76);
          below.slice(1).forEach(({ y, size }, i) => expect(y - below[i]!.y).toBeGreaterThan(size * 0.95));
        }
      }
    }
  });

  it("takes the drawing of the show, then of the tour, then the letter box", () => {
    expect(drawing(show)).toBe("rabbit");
    expect(drawing({ ...show, motif: "paixiao" })).toBe("paixiao");
    expect(drawing(own)).toBe("postbox");
    for (const motif of OWN_MOTIFS) expect(drawing({ ...own, motif })).toBe(motif);
  });

  it("leaves an empty place without paper, shadow or year", () => {
    const kinds = stampScene(show, "slot").shapes.map(({ kind }) => kind);
    expect(kinds.filter((kind) => kind === "text")).toHaveLength(3);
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
