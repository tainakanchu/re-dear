import { beforeAll, describe, expect, it, vi } from "vitest";
import type { ImageSize } from "../../../shared/types.ts";
import type { PlacedStamp } from "../../../src/art/layout.ts";
import { missedPlaces, renderLetter, stampPlaces, type LetterOptions } from "../../../src/art/letter.ts";
import { letterText } from "../../../src/art/messages.ts";
import { palette } from "../../../src/art/palette.ts";
import type { Shape } from "../../../src/art/scene.ts";
import { PICTURE, printScene, STAMP, stampScene } from "../../../src/art/stamp.ts";
import { formatDate } from "../../../src/lib/format.ts";
import { stampAt } from "../../../src/ui/letter/stampAt.ts";
import { nights, Recorder } from "./fixtures.ts";

beforeAll(() => {
  vi.stubGlobal("Path2D", class {});
});

const SIZES: ImageSize[] = ["story", "feed"];

/** A letter with as many nights as there are marks, in the order of their dates: "o" for been to, "x" for missed. */
function letter(marks: string, rest: Partial<LetterOptions> = {}): LetterOptions {
  const all = nights(marks.length);
  const those = (mark: string) => all.filter((_, i) => marks[i] === mark);
  return { items: those("o"), missed: those("x"), name: "小安", design: "stamps", size: "story", siteLabel: "example.org", ...rest };
}

/** Every letter with two to five nights of which some were missed. */
const MIXED = [2, 3, 4, 5].flatMap((count) =>
  Array.from({ length: 2 ** count - 2 }, (_, i) =>
    (i + 1).toString(2).padStart(count, "0").replaceAll("0", "o").replaceAll("1", "x"),
  ),
);
const allBeenTo = (marks: string) => "o".repeat(marks.length);

function render(options: LetterOptions) {
  const canvas = new Recorder();
  return { ...renderLetter(canvas.context, options), written: canvas.written };
}

describe("the pale prints of missed shows", () => {
  const middles = (places: readonly PlacedStamp[]) =>
    places.map(({ id, x, y, w, h }) => `${id} ${Math.round(x + w / 2)} ${Math.round(y + h / 2)}`).sort();

  it("lie where the stamps of these nights would lie, and in a post cost the others nothing", () => {
    for (const marks of MIXED) {
      const options = letter(marks, { size: "feed" });
      const usual = stampPlaces(letter(allBeenTo(marks), { size: "feed" }));
      expect(missedPlaces(options).map(({ id }) => id).sort()).toEqual(options.missed!.map(({ id }) => id).sort());
      expect(middles([...stampPlaces(options), ...missedPlaces(options)])).toEqual(middles(usual));
      for (const { w } of stampPlaces(options)) expect(w).toBeCloseTo(usual[0]!.w);
    }
  });

  it("cost the stamps of a story little", () => {
    for (const marks of MIXED) {
      const [usual] = stampPlaces(letter(allBeenTo(marks)));
      for (const { w } of stampPlaces(letter(marks))) expect(w / usual!.w).toBeGreaterThan(0.88);
    }
  });

  it("are covered by the stamp that takes their place", () => {
    for (const marks of MIXED) {
      const stamps = stampPlaces(letter(allBeenTo(marks), { size: "feed" }));
      for (const { id, x, y, w, h, angle } of missedPlaces(letter(marks, { size: "feed" }))) {
        expect(angle).toBe(0);
        const stamp = stamps.filter((one) => one.id === id);
        for (const left of [x, x + w]) for (const top of [y, y + h]) expect(stampAt(stamp, left, top)).toBeDefined();
      }
    }
  });

  it("keep their words clear of the stamps beside them", () => {
    for (const size of SIZES) {
      for (const marks of MIXED) {
        const options = letter(marks, { size });
        const stamps = stampPlaces(options);
        for (const { x, y, w } of missedPlaces(options)) {
          for (let u = PICTURE.x; u <= PICTURE.x + PICTURE.w; u += 2) {
            for (let v = 80; v <= 114; v += 2) {
              expect(stampAt(stamps, x + (u * w) / STAMP.width, y + (v * w) / STAMP.width), marks).toBeUndefined();
            }
          }
        }
      }
    }
  });

  it("speak in grey, and so does the letter about them", () => {
    const { nights: several, night: one } = letterText.missed;
    const grey = (marks: string, size: ImageSize = "story") =>
      render(letter(marks, { size })).written.flatMap(({ text, color }) => (color === palette.grey ? [text] : []));
    const { city, date } = letter("oxo").missed![0]!;
    expect(grey("ooo")).toEqual([]);
    expect(grey("oxo")).toEqual(["Two-way", "Street", `${city} ${formatDate(date)}`, ...one]);
    expect(grey("xxo").slice(-2)).toEqual(several);
    expect(grey("oxo", "feed").at(-1)).toBe(one.join(""));
    expect(grey("xxo", "feed").at(-1)).toBe(several.join(""));
  });

  it("have no paper of their own", () => {
    const [item] = nights(1);
    const isPaper = (shape: Shape) => shape.kind === "path" && shape.fill === palette.white;
    expect(stampScene(item!, "on", 300).shapes.filter(isPaper)).toHaveLength(1);
    expect(printScene(item!, 300).shapes.filter(isPaper)).toEqual([]);
  });
});

describe("the thanks on a letter with missed shows", () => {
  const { thanks, missed } = letterText;
  const isThanks = ({ text }: { text: string }) => [...thanks, ...missed.nights, ...missed.night].some((part) => text.includes(part));

  it("still end with the goodbye", () => {
    for (const size of SIZES) {
      const { written } = render(letter("oxxo", { size }));
      expect(written.filter(isThanks).map(({ text }) => text).join("")).toBe(
        "有你們的晚上，我都好好收著。沒去到的那幾晚，也留了位子。謝謝，下次見。",
      );
    }
  });

  it("keep their size beside a name that is squeezed into its place", () => {
    for (const size of SIZES) {
      const { written } = render(letter("ooo", { size, name: "⸻".repeat(20) }));
      expect(written.filter(isThanks).map((line) => line.size)).toEqual(thanks.map(() => 38));
    }
  });

  it("keep clear of the closing, of a long name and of the stamps", () => {
    const names = ["小安", "陳林黃張李王吳劉蔡楊許鄭謝郭洪邱曾廖賴徐", "W".repeat(20)];
    for (const { size, name } of SIZES.flatMap((size) => names.map((name) => ({ size, name })))) {
      for (const marks of MIXED) {
        const { written, stamps } = render(letter(marks, { size, name }));
        const end = written.findIndex(({ text }) => text === letterText.closing);
        const signature = written.slice(0, end + 1).filter(({ right }) => Math.abs(right - 980) < 0.01);
        for (const { left, right, y, size: type } of written.filter(isThanks)) {
          expect(type).toBeGreaterThan(25);
          for (const other of signature) if (Math.abs(other.y - y) < type) expect(other.left - right).toBeGreaterThan(20);
          for (const stamp of stamps) {
            if (stamp.x < right && stamp.x + stamp.w > left) expect(y - type * 0.86 - (stamp.y + stamp.h)).toBeGreaterThan(5);
          }
        }
      }
    }
  });
});
