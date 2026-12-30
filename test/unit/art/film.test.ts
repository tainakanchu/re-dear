import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createFilm, drawClosed } from "../../../src/art/film.ts";
import { PAGES, renderLetter, stampLetter, type LetterOptions } from "../../../src/art/letter.ts";
import { letterText } from "../../../src/art/messages.ts";
import { penLetters } from "../../../src/art/pen.ts";
import { drawScene } from "../../../src/art/scene.ts";
import { overlap, STAMPED_BY } from "../../../src/art/score.ts";
import { nights, Recorder, type Written } from "./fixtures.ts";

vi.mock("../../../src/art/scene.ts", async (load) => {
  const scene = await load<typeof import("../../../src/art/scene.ts")>();
  return { ...scene, drawScene: vi.fn(scene.drawScene) };
});

/** A canvas without pixels: it remembers the words on it, also those of canvases copied to it, and what was copied last. */
class Paper extends Recorder {
  readonly canvas = this;
  width = 0;
  height = 0;
  copied: unknown;
  getContext() {
    return this;
  }
  override drawImage(source?: unknown, x = 0, y = 0, width?: number) {
    this.copied = source;
    // What is copied in another size is on the move.
    if (!(source instanceof Paper) || width !== undefined) return;
    for (const word of source.written) this.written.push({ ...word, left: word.left + x, right: word.right + x, y: word.y + y });
  }
  transform() {}
  putImageData() {}
  getImageData(_x: number, _y: number, width: number, height: number) {
    return { width, height, data: new Uint8ClampedArray(width * height * 4) };
  }
}

const papers: Paper[] = [];
beforeAll(() => {
  vi.stubGlobal("Path2D", class {});
  vi.stubGlobal("document", {
    createElement: () => {
      papers.push(new Paper());
      return papers.at(-1);
    },
  });
});
afterAll(() => vi.unstubAllGlobals());

const COUNTS = [1, 2, 3, 7, 12, 13, 14, 40, 150];
const letter = (count: number, rest: Partial<LetterOptions> = {}): LetterOptions => ({
  items: nights(count),
  name: "小安",
  design: "stamps",
  size: "story",
  siteLabel: "example.org/re-dear",
  ...rest,
});

/** The film, a screen to show it on, and its table: the paper with everything that has come to rest. */
function show(count: number, rest?: Partial<LetterOptions>) {
  papers.length = 0;
  const film = createFilm(letter(count, rest));
  const [table] = papers;
  const screen = new Paper();
  const at = (seconds: number) => (film.drawFrame(screen.context, seconds), screen);
  return { film, still: film.still as unknown as Paper, table: table!, at };
}

const captions = (count: number, rest?: Partial<LetterOptions>) => {
  const paper = new Recorder();
  renderLetter(paper.context, letter(count, rest));
  return paper.written;
};

/** What can be read where, however often it was drawn there. */
const places = (written: readonly Written[]) =>
  [...new Set(written.map(({ text, left, y, size }) => [text, ...[left, y, size].map((value) => value.toFixed(3))].join(" ")))].sort();

describe("createFilm", () => {
  it("is equally long for every letter", () => {
    expect(new Set(COUNTS.map((count) => show(count).film.duration)).size).toBe(1);
  });

  it("begins with the closed envelope that is seen while it is made", () => {
    const closed = new Paper();
    drawClosed(closed.context, 1);
    expect(closed.written.map(({ text }) => text)).toEqual([letterText.film.title, letterText.film.byHand]);
    // In the film the sheet is in it already.
    expect(places(show(7).at(0).written)).toEqual(expect.arrayContaining(places(closed.written)));
  });

  it.each(COUNTS)("%i: stands still as the finished picture at the end", (count) => {
    const { film, still, at } = show(count);
    expect(still.written).toEqual(captions(count));
    for (const seconds of [film.duration - 1.5, film.duration - 0.75, film.duration]) expect(at(seconds).copied).toBe(still);
  });

  it.each(COUNTS)("%i: has all stamps on the letter in time, where the picture has them", (count) => {
    const { still, table, at } = show(count);
    // One more pose to straighten the last one.
    at(STAMPED_BY + 0.1);
    // With few stamps the pen has already gone on.
    const { thanks, closing } = letterText;
    const after = [...thanks, closing, "小安"] as string[];
    const [expected, settled] = [still, table].map(({ written }) => places(written.filter(({ text }) => !after.includes(text))));
    expect(settled).toEqual(expected);
  });

  it.each([14, 24, 40, 150])("%i: lays the stamps over each other as the letter does, whichever came first", (count) => {
    const { table, at } = show(count);
    vi.mocked(drawScene).mockClear();
    at(STAMPED_BY + 0.1);
    const drawn = vi.mocked(drawScene).mock.calls.flatMap(([ctx, , { x, y }]) => (ctx === table.context ? [`${x} ${y}`] : []));
    const { stamps } = stampLetter(new Recorder().context, letter(count), PAGES.story);
    const turns = stamps.map(({ x, y }) => drawn.lastIndexOf(`${x} ${y}`));
    expect(turns).not.toContain(-1);
    stamps.forEach((above, i) => {
      for (const [k, below] of stamps.slice(0, i).entries()) if (overlap(above, below)) expect(turns[i]).toBeGreaterThan(turns[k]!);
    });
  });

  it("has missed shows on the paper before anything is written", () => {
    const missed = [{ id: "missed", date: "2019-04-11", city: "花蓮", name: "Bubble Logic" }];
    const { film, still, at } = show(3, { missed, size: "feed" });
    // The sheet has just come out.
    const words = at(1.9).written.map(({ text }) => text);
    expect(words).toContain("花蓮 2019.04.11");
    expect(words).not.toContain(letterText.missed.night[0]);
    expect(still.written).toEqual(captions(3, { missed }));
    expect(at(film.duration).copied).toBe(still);
  });

  it("writes one line after the other", () => {
    const { film, table, at } = show(7);
    const { greeting, thanks, closing } = letterText;
    const lines = [greeting, ...thanks, closing] as string[];
    for (let seconds = 0; seconds < film.duration - 1.5; seconds += 0.1) at(seconds);
    expect(table.written.map(({ text }) => text).filter((text) => lines.includes(text))).toEqual(lines);
  });

  it("never shows a number of the person", () => {
    const { film, table, at } = show(40);
    const screen = at(0);
    for (let seconds = 0; seconds <= film.duration; seconds += 0.1) at(seconds);
    const words = [...screen.written, ...table.written].map(({ text }) => text).filter((text) => text !== letterText.footer.page);
    for (const text of words) expect(text.replace(/20\d\d(\.\d{1,2}){1,2}|\d{1,2}\.\d{1,2}|\d{1,2}月|\b20\d\d\b/g, "")).not.toMatch(/\d/);
  });
});

describe("release", () => {
  it("gives the memory of the large canvases back", () => {
    const { film, at } = show(40);
    for (let seconds = 0; seconds <= film.duration; seconds += 0.1) at(seconds);
    const pixels = () => papers.reduce((sum, { width, height }) => sum + width * height, 0);
    const before = pixels();
    expect(before).toBeGreaterThan(2 * 1080 * 1920);
    film.release();
    expect(pixels()).toBeLessThan(before / 20);
  });
});

describe("pen", () => {
  it("knows how to write every letter of the Latin lines, and no others", () => {
    const words = letterText.greeting + letterText.closing + letterText.film.byHand;
    expect(Object.keys(penLetters).sort()).toEqual([...new Set(words)].sort());
    for (const { advance, strokes } of Object.values(penLetters)) {
      expect(advance).toBeGreaterThan(0);
      for (const stroke of strokes) {
        expect(stroke.length % 2).toBe(0);
        expect(stroke.length).toBeGreaterThanOrEqual(4);
      }
    }
  });
});
