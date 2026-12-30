import { beforeAll, describe, expect, it, vi } from "vitest";
import type { ImageDesign, ImageSize } from "../../../shared/types.ts";
import { COVER_STAMPS, imageSize, letterTexts, renderLetter, type LetterOptions } from "../../../src/art/letter.ts";
import { letterText } from "../../../src/art/messages.ts";
import { monthDay } from "../../../src/art/stamp.ts";
import { formatDate } from "../../../src/lib/format.ts";
import { nights, Recorder } from "./fixtures.ts";

beforeAll(() => {
  vi.stubGlobal("Path2D", class {});
});

const DESIGNS: ImageDesign[] = ["stamps", "letter", "cover"];
const SIZES: ImageSize[] = ["story", "feed"];
const COUNTS = [0, 1, 2, 3, 7, 12, 24, 40, 80, 150];
const SITE = "example.org/re-dear";
const FOOTER: string[] = [letterText.footer.page, letterText.footer.unofficial, SITE];

const every = DESIGNS.flatMap((design) => SIZES.flatMap((size) => COUNTS.map((count) => ({ design, size, count }))));

function render(options: Partial<LetterOptions> & { count: number }) {
  const { count, ...rest } = options;
  const canvas = new Recorder();
  const all: LetterOptions = { items: nights(count), name: "小安", design: "stamps", size: "story", siteLabel: SITE, ...rest };
  return { ...renderLetter(canvas.context, all), written: canvas.written, options: all };
}

describe("renderLetter", () => {
  it.each(every)("$design, $size, $count: never puts a number on the person", (options) => {
    for (const { text } of render(options).written) {
      if (text === letterText.footer.page) continue;
      // Whatever digits remain once the dates are gone would be a count.
      expect(text.replace(/20\d\d(\.\d\d){1,2}|\d\d\.\d\d|\d\d月|\b20\d\d\b/g, "")).not.toMatch(/\d/);
      expect(text).not.toMatch(/[一二兩三四五六七八九十百]+(場|次|座|個城市|年來)/);
    }
  });

  it.each(every)("$design, $size, $count: keeps its words readable and clear of Instagram's interface", (options) => {
    const { height } = imageSize(options.size);
    const [top, bottom] = options.size === "story" ? [250, height - 250] : [56, height - 56];
    for (const { text, left, right, y, size, family } of render(options).written) {
      expect(y - size * 0.75, text).toBeGreaterThanOrEqual(top);
      expect(y, text).toBeLessThanOrEqual(bottom);
      expect(left, text).toBeGreaterThan(20);
      expect(right, text).toBeLessThan(1060);
      if (FOOTER.includes(text)) expect(size).toBeGreaterThanOrEqual(22);
      else if (!family.includes("Noto Serif")) expect(size, text).toBeGreaterThan(25);
      // The year in the corner of a stamp belongs to its picture.
      else if (!/^20\d\d$/.test(text)) expect(size, text).toBeGreaterThan(options.count <= 80 ? 15.9 : 15);
    }
  });

  it.each(every)("$design, $size, $count: says what it is, wherever it travels", (options) => {
    const words = render(options).written.map(({ text }) => text);
    for (const line of FOOTER) expect(words).toContain(line);
    expect(words).toContain("Dear Sweet John,");
    expect(words).toContain("Yours truly,");
  });

  it("says the same things on every stamp of a letter: name, city and date, or the city alone", () => {
    for (const size of SIZES) {
      for (const count of [1, 3, 9, 12, 24, 40, 80]) {
        const { written, options } = render({ count, size });
        const words = written.map(({ text }) => text);
        const days = options.items.filter(({ date }) => date.length === 10);
        const dated = days.filter(
          ({ city, date }) =>
            words.includes(`${city} ${formatDate(date)}`) || (city.length > 2 && words.includes(`${city} ${monthDay(date)}`)),
        );
        expect(dated).toHaveLength(count <= 24 ? days.length : 0);
        expect(words.filter((text) => text === "Two-way" || text === "Two-way Street").length > 0).toBe(count <= 24);
      }
    }
  });

  it("puts every show on the stamps and returns where", () => {
    for (const size of SIZES) {
      for (const count of COUNTS) {
        const { stamps } = render({ count, size });
        expect(stamps.map(({ id }) => id).sort()).toEqual(nights(count).map(({ id }) => id).sort());
        for (const { y, h } of stamps) {
          expect(y + h / 2).toBeGreaterThan(size === "story" ? 400 : 200);
          expect(y + h / 2).toBeLessThan(size === "story" ? 1400 : 1050);
        }
      }
    }
  });

  it("gives a short letter all its stamps, and a long one none", () => {
    for (const [size, most] of [["story", 12], ["feed", 7]] as const) {
      const shown = (count: number) => render({ count, size, design: "letter" }).stamps.length;
      for (let count = 1; count <= most; count++) expect(shown(count)).toBe(count);
      for (const count of COUNTS) expect([0, count]).toContain(shown(count));
    }
  });

  it("keeps the stamps of a written letter at a distance from its closing", () => {
    for (const size of SIZES) {
      for (const name of ["小安", "一二三四五六七八九十一二三四五六七八九十"]) {
        for (let count = 1; count <= 12; count++) {
          const { stamps, written } = render({ count, name, size, design: "letter" });
          const closing = written.find(({ text }) => text === letterText.closing)!;
          for (const { y, h } of stamps) expect(closing.y - closing.size * 0.8 - (y + h)).toBeGreaterThan(45);
        }
      }
    }
  });

  it("keeps the name clear of the y that hangs down from the closing", () => {
    for (const design of DESIGNS) {
      for (const name of ["小安", "一二三四五六七八九十一二三四五六七八九十"]) {
        const { written } = render({ count: 3, name, design });
        const closing = written.find(({ text }) => text === letterText.closing)!;
        const first = written.find(({ text }) => name.startsWith(text))!;
        const gap = first.y - first.size * 0.8 - (closing.y + closing.size * 0.4);
        expect(gap).toBeGreaterThan(design === "letter" ? 5 : 10);
      }
    }
  });

  it("puts the latest stamps on the cover, or the chosen ones", () => {
    const items = nights(20);
    const shown = (coverStampIds?: string[]) =>
      render({ count: 0, items, design: "cover", coverStampIds }).stamps.map(({ id }) => id);
    const ids = items.map(({ id }) => id);
    expect(shown()).toEqual(ids.slice(-COVER_STAMPS));
    expect(shown([])).toEqual(ids.slice(-COVER_STAMPS));
    expect(shown([ids[7]!, ids[2]!])).toEqual([ids[2], ids[7]]);
    expect(shown(ids)).toHaveLength(COVER_STAMPS);
    // One chosen stamp that is still there is a choice; none of them left is no choice.
    expect(shown(["gone", ids[0]!])).toEqual([ids[0]]);
    expect(shown(["gone"])).toEqual(ids.slice(-COVER_STAMPS));
  });

  it("invites to choose a photo only while there is none", () => {
    const words = render({ count: 3, design: "cover" }).written.map(({ text }) => text);
    expect(words).toContain(letterText.cover.choosePhoto);
    expect(words).toContain(letterText.cover.photoStays);
  });

  it("signs with the name, in two lines when it is long, and never with a gap", () => {
    const signature = (name: string) => {
      const { written } = render({ count: 3, name });
      const closing = written.findIndex(({ text }) => text === "Yours truly,");
      return written.slice(0, closing).filter(({ right }) => Math.abs(right - 980) < 0.01);
    };
    expect(signature("小安").map(({ text }) => text)).toEqual(["小安"]);
    expect(signature("  ").map(({ text }) => text)).toEqual([letterText.someone]);
    const long = signature("陳林黃張李王吳劉蔡楊許鄭謝郭洪邱曾廖賴徐多餘的字");
    expect(long.map(({ text }) => text)).toEqual(["陳林黃張李王吳劉蔡楊", "許鄭謝郭洪邱曾廖賴徐"]);
    for (const { left, size } of [...long, ...signature("MMMMMMMMMMMMMMMMMMMM")]) {
      expect(left).toBeGreaterThan(440);
      expect(size).toBeGreaterThanOrEqual(34);
    }
  });

  it("asks for exactly the fonts and letters it draws with", () => {
    for (const { design, size, count } of every) {
      const { written, options } = render({ design, size, count, name: "阿凱" });
      const loaded = new Map([...letterTexts(options)].map(([font, text]) => [font.family, text]));
      // The two weights of the serif share a family; together they have to cover it.
      const serif = [...letterTexts(options)].filter(([{ family }]) => family.includes("Noto Serif")).map(([, text]) => text);
      for (const { text, family } of written) {
        const available = family.includes("Noto Serif") ? serif.join("") : loaded.get(family);
        for (const char of text.replaceAll(/\s/g, "")) expect(available, `${text} in ${family}`).toContain(char);
      }
    }
  });
});
