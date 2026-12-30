import { describe, expect, it } from "vitest";
import { fonts } from "../../../src/art/fonts.ts";
import { layoutNights } from "../../../src/art/nights.ts";
import { measure, nights, widthOf } from "./fixtures.ts";

const story = { x: 100, y: 494, w: 880, h: 926 };
const feed = { x: 100, y: 334, w: 880, h: 692 };
const COUNTS = [1, 2, 6, 7, 12, 13, 18, 30, 45, 60, 90, 150, 400];

describe("layoutNights", () => {
  it.each(COUNTS)("keeps %i nights on the paper, in readable type", (count) => {
    for (const area of [story, feed]) {
      const { lines, rules, height } = layoutNights(nights(count), area, measure);
      expect(height).toBeLessThanOrEqual(area.h);
      for (const { text, size, x, y, maxWidth = Infinity } of lines) {
        expect(size).toBeGreaterThanOrEqual(26);
        expect(x).toBeGreaterThanOrEqual(area.x);
        expect(x + Math.min(maxWidth, widthOf(text, size))).toBeLessThanOrEqual(area.x + area.w + 0.5);
        expect(rules).toContain(y);
        // Squeezed at most as much as handwriting can take.
        expect(widthOf(text, size) * 0.81).toBeLessThan(maxWidth);
      }
    }
  });

  it("leaves no night out: each one appears with its year and city", () => {
    for (const area of [story, feed]) {
      for (const count of COUNTS) {
        const items = nights(count);
        const byYear = new Map<string, string>();
        let year = "";
        // Read the way a person does: down each column, or line by line.
        for (const { text } of layoutNights(items, area, measure).lines) {
          if (/^20\d\d$/.test(text)) year = text;
          byYear.set(year, `${byYear.get(year) ?? ""} ${text}`);
        }
        for (const { date, city } of items) expect(byYear.get(date.slice(0, 4)), `${count}: ${date}`).toContain(city);
      }
    }
  });

  it("gives every date as long as there is room", () => {
    const items = nights(45);
    const written = layoutNights(items, story, measure).lines.map(({ text }) => text).join(" ");
    const complete = items.filter(({ date }) => date.length === 10);
    expect(complete.length).toBeGreaterThan(40);
    for (const { date } of complete) expect(written).toContain(date.slice(5).replace("-", "."));
  });

  it("writes only as much of a date as the visitor remembers", () => {
    const own = (date: string, city: string) => ({ id: date, date, city, name: "学園祭ライブ" });
    const items = [own("2018", "台北"), own("2019-05", "大阪"), own("2019-11-04", ""), own("2022", "")];
    const { lines } = layoutNights(items, story, measure);
    const rows = [...new Set(lines.map(({ y }) => y))];
    expect(rows.map((row) => lines.filter(({ y }) => y === row).map(({ text }) => text))).toEqual([
      ["2018", "台北", "学園祭ライブ"],
      ["2019", "05月", "大阪", "学園祭ライブ"],
      ["11.04", "学園祭ライブ"],
      ["2022", "学園祭ライブ"],
    ]);
    // The columns stay where they are, with or without a date.
    const edges = (word: string) => new Set(lines.filter(({ text }) => text === word).map(({ x }) => x));
    expect(edges("学園祭ライブ").size).toBe(1);
  });

  it("wastes no room on a column that nobody fills", () => {
    const [year, name] = layoutNights([{ id: "a", date: "2018", city: "", name: "学園祭ライブ" }], story, measure).lines;
    expect(name!.x).toBeLessThan(year!.x + widthOf(year!.text, year!.size) + year!.size);
  });

  it("keeps stray spaces out of a crowded list too", () => {
    for (const count of [90, 150]) {
      const written = layoutNights(nights(count), feed, measure).lines.map(({ text }) => text);
      for (const text of written) expect(text).toBe(text.trim());
    }
    expect(layoutNights(nights(60), story, measure).lines.map(({ text }) => text).join("|")).toMatch(/\d月/);
  });

  it("sets a crowded list in columns, and gives a long entry the room of several", () => {
    const own = (date: string, city: string) => ({ id: date, date, city, name: "一二三四五六七八九十" });
    const items = [...nights(56), own("2018", "台北"), own("2019-05-04", ""), own("2021-08-06", "胡志明市")];
    const { lines } = layoutNights(items.sort((a, b) => a.date.localeCompare(b.date)), story, measure);
    const entries = lines
      .filter(({ font }) => font === fonts.hand)
      .map(({ text, size, x, y }) => ({ text, size, x, y, end: x + widthOf(text, size) }));
    expect(entries.map(({ text }) => text)).toEqual(expect.arrayContaining(["台北", "05.04 一二三四五六七八九十", "08.06 胡志明市"]));
    const columns = [...new Set(entries.map(({ x }) => Math.round(x)))].sort((a, b) => a - b);
    const steps = columns.slice(1).map((x, i) => x - columns[i]!);
    expect(steps.length).toBeGreaterThan(1);
    expect(Math.max(...steps) - Math.min(...steps)).toBeLessThanOrEqual(1);
    // The last column ends where the paper does, and no entry runs into the next one.
    expect(Math.max(...entries.map(({ end }) => end))).toBeCloseTo(story.x + story.w);
    entries.slice(1).forEach(({ x, y, size }, i) => {
      const before = entries[i]!;
      if (before.y === y) expect(x - before.end, before.text).toBeGreaterThan(size * 0.7);
    });
  });

  it("calls a tour by its full name, or by its short one where two columns leave less room", () => {
    const items = nights(60).filter(({ city }) => city.length === 2);
    const written = (count: number) => layoutNights(items.slice(0, count), story, measure).lines.map(({ text }) => text);
    expect(written(12)).toContain("Middle of a Two-way Street");
    expect(written(30)).toContain("Two-way Street");
    for (const count of [12, 24, 30]) for (const text of written(count)) expect(text).not.toContain("…");
  });

  it("ends a name that is too long for its column at a pause, not inside a word", () => {
    const items = nights(29).filter(({ city }) => city.length === 2);
    const written = (name: string) =>
      layoutNights([...items, { id: "long", date: "2026-05-02", city: "南投", name }], story, measure).lines.map(({ text }) => text);
    expect(written("海邊小鎮傳奇慶典嘉年華")).toContain("海邊小鎮傳奇…");
    expect(written("海邊小鎮音樂節")).toContain("海邊小鎮音樂節");
    // Without a pause that is early enough it is cut where the room ends.
    expect(written("一二三四五六七八九十甲乙丙丁戊己庚辛壬癸").some((text) => /^一二三四五.*…$/.test(text))).toBe(true);
  });

  it("is empty without nights", () => {
    expect(layoutNights([], story, measure)).toEqual({ lines: [], rules: [], height: 0 });
  });
});
