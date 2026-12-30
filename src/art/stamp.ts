/** One stamp for one show, 90 x 120 units. */
import type { Tour } from "../../shared/types.ts";
import { formatDate } from "../lib/format.ts";
import { twoLines } from "../lib/phrases.ts";
import { box, fill } from "./draw.ts";
import { fonts, serifWidth, type Font } from "./fonts.ts";
import { motifById, motifs, type Motif } from "./motifs.ts";
import { palette, SHADOW } from "./palette.ts";
import type { PathShape, Scene, Shape, TextShape } from "./scene.ts";
import { shorten, wrap } from "./typeset.ts";

export const STAMP = { width: 90, height: 120 } as const;
export const PICTURE = { x: 8, y: 8, w: 74, h: 68 } as const;

/** What a stamp needs to know about a show; the items of a selection fit as they are. */
export interface StampItem {
  id: string;
  date: string;
  /** May be empty for a show the visitor added. */
  city: string;
  /** Of the tour, the festival or the evening, in full. */
  name: string;
  /** Absent for shows the visitor added. */
  tour?: Pick<Tour, "title" | "short" | "kind" | "motif">;
  /** The show's own drawing, where the one of its tour does not fit. */
  motif?: string;
}

export type StampState = "slot" | "on";

/** Repeatable "randomness" between -1 and 1, so that a stamp always sits the way it was stuck on. */
export function seeded(id: string, salt = ""): number {
  let hash = 0x811c9dc5;
  for (const char of id + salt) hash = Math.imul(hash ^ char.codePointAt(0)!, 0x01000193);
  hash = Math.imul(hash ^ (hash >>> 15), 0x2c1b3c6d);
  return ((hash ^ (hash >>> 13)) >>> 0) / 0x7fffffff - 1;
}

/** Resting angle of a stamp in degrees, at most 3 either way. */
export const stampTilt = (id: string): number => seeded(id) * 3;

function perforated(x: number, y: number): string {
  const r = 2.3;
  const side = (count: number, length: number, dx: number, dy: number) => {
    const tooth = length / count / 2 - r;
    const notch = `l${dx * tooth} ${dy * tooth}a${r} ${r} 0 0 0 ${dx * 2 * r} ${dy * 2 * r}l${dx * tooth} ${dy * tooth}`;
    return notch.repeat(count);
  };
  const { width, height } = STAMP;
  return `M${x} ${y}${side(11, width, 1, 0)}${side(15, height, 0, 1)}${side(11, width, -1, 0)}${side(15, height, 0, -1)}Z`;
}

const shadow = fill(SHADOW, perforated(1.4, 1.9));
const sheet: PathShape = { ...fill(palette.white, perforated(0, 0)), stroke: palette.mist, width: 0.35 };
const slot: PathShape = {
  kind: "path",
  d: box(2, 2, STAMP.width - 4, STAMP.height - 4, 1),
  fill: palette.white,
  stroke: palette.mist,
  width: 1.2,
  dash: [3.2, 3],
};

/**
 * 貢寮國際海洋音樂祭 2023 → 貢寮國際海洋音樂祭: the year is on the stamp already. Only a year that stands by itself
 * goes: 2019年校慶 is a name.
 */
export const withoutYear = (name: string): string =>
  name.replace(/(?:^|[\s(（]+)20\d\d(?=$|[\s)）])[)）\s]*/gu, " ").trim() || name;

/** What follows the year of a date: 05.04, or 05月 when the visitor only remembers the month, or nothing. */
export function monthDay(date: string): string {
  const [, month, day] = date.split("-");
  if (month === undefined) return "";
  return day === undefined ? `${month}月` : `${month}.${day}`;
}

/** What the stamp calls the evening. */
export const stampName = ({ name, tour }: StampItem): string =>
  tour?.short !== undefined && name === tour.title ? tour.short : withoutYear(name);

const CAPTION = { x: PICTURE.x, w: PICTURE.w, top: PICTURE.y + PICTURE.h, bottom: 115.6 } as const;

/**
 * Sizes in pixels of the image: type that is easy to read on a phone, small print, and how small a name may become
 * before it is cut. On every stamp with a name, a whole date beside a city of two characters is at least small print.
 */
const READABLE = 26;
const SMALL_PRINT = 15.9;
const SMALLEST = 13.5;

/**
 * How wide a stamp has to be on the image, in pixels, to give name, city and date. A narrower one gives the city alone.
 * All stamps of a letter have one width, so all of them say the same things.
 */
export const NAMED = 148;

interface Row {
  text: string;
  font: Font;
  size: number;
}

const fit = (text: string, size: number): number => Math.min(size, CAPTION.w / serifWidth(text));

/** A name in one line if it can be about as large as in two; one that is too long even then loses its end. */
function nameRows(name: string, largest: { one: number; two: number }, smallest: number): Row[] {
  const rows = (lines: string[], size: number) => lines.map((text): Row => ({ text, font: fonts.bold, size }));
  const lines = twoLines(name, serifWidth);
  const one = fit(name, largest.one);
  const two = Math.min(...lines.map((line) => fit(line, largest.two)));
  if (Math.max(one, two) < smallest) {
    const width = CAPTION.w / smallest;
    const [first = "", ...rest] = wrap(name, width, serifWidth);
    const end = rest.length > 0 ? [shorten(name.slice(first.length).trim(), width, serifWidth)] : [];
    return rows([shorten(first, width, serifWidth), ...end], smallest);
  }
  return lines.length === 1 || one > two * 0.9 ? rows([name], one) : rows(lines, two);
}

/** Sets lines one below the other, in the middle of the room under the picture. */
function stack(rows: readonly Row[]): TextShape[] {
  // Chinese characters reach from 0.86 above to 0.09 below the baseline.
  let end = 0;
  const baselines = rows.map(({ size }, i) => {
    const baseline = end + (i > 0 ? size * 0.16 : 0) + size * 0.86;
    end = baseline + size * 0.09;
    return baseline;
  });
  const start = (CAPTION.top + CAPTION.bottom - end) / 2;
  return rows.map(({ text, font, size }, i) => ({
    kind: "text",
    text,
    x: CAPTION.x,
    y: start + baselines[i]!,
    size,
    ...font,
    fill: palette.ink,
  }));
}

function caption(item: StampItem, width: number): TextShape[] {
  const { city, date } = item;
  const name = stampName(item);
  const pixel = STAMP.width / width;
  if (width < NAMED) {
    const size = Math.min(28, READABLE * pixel);
    if (city) return stack([{ text: city, font: fonts.bold, size: fit(city, size) }]);
    return stack(nameRows(name, { one: size, two: 17 }, Math.min(17, SMALLEST * pixel)));
  }
  // Next to a long city there is no room for the year; it stands in the corner of the picture too.
  const [full, short] = [formatDate(date), monthDay(date)].map((day) => `${city} ${day}`.trim());
  const when = [full, short].find((text) => fit(text!, 10.2) >= SMALL_PRINT * pixel) ?? short!;
  return stack([
    ...nameRows(name, { one: 15.5, two: 11.2 }, SMALLEST * pixel),
    ...(when ? [{ text: when, font: fonts.serif, size: fit(when, 10.2) }] : []),
  ]);
}

/** Lies over a picture that is only printed on this paper, like the pale ones in a stamp album. */
const veil = (paper: string): PathShape => ({
  ...fill(paper, box(PICTURE.x - 0.5, PICTURE.y - 0.5, PICTURE.w + 1, PICTURE.h + 1)),
  opacity: 0.86,
});
const VEIL = veil(palette.white);

const pictureOf = (motif: Motif): Shape => ({
  kind: "window",
  ...PICTURE,
  side: 100,
  shapes: [fill(motif.ground, box(-2, -2, 104, 104)), ...motif.shapes],
});

const motifFor = ({ motif, tour }: StampItem): Motif => motifById(motif ?? tour?.motif ?? "postbox");

/** The place where the first stamp will go, for a letter that has none yet. */
export const waitingScene: Scene = {
  ...STAMP,
  shapes: [{ ...slot, width: 0.5, dash: [2.4, 2] }, pictureOf(motifs.envelope), VEIL],
};

const printEdge: PathShape = { kind: "path", d: slot.d, stroke: palette.fog, width: 0.8, dash: slot.dash };
const printVeil = veil(palette.paper);

/**
 * A show somebody could not go to, printed on the paper of the letter. Nobody may take it for a stamp, not even from
 * afar, so it has no paper of its own. `width` is as for a stamp.
 */
export function printScene(item: StampItem, width: number): Scene {
  const words = caption(item, width).map((line) => ({ ...line, ...fonts.serif, fill: palette.grey }));
  return { ...STAMP, shapes: [printEdge, pictureOf(motifFor(item)), printVeil, ...words] };
}

/** `width` is that of the stamp on the image, in pixels: a small one says less, in larger type. */
export function stampScene(item: StampItem, state: StampState = "on", width = Infinity): Scene {
  const motif = motifFor(item);
  const picture = pictureOf(motif);
  if (state === "slot") return { ...STAMP, shapes: [slot, picture, VEIL, ...caption(item, width)] };
  const size = Math.min(9.2, Math.max(8, (20 * STAMP.width) / width));
  const year: TextShape = {
    kind: "text",
    text: item.date.slice(0, 4),
    x: PICTURE.x + PICTURE.w - 3.4,
    y: PICTURE.y + size * 1.1,
    size,
    ...fonts.bold,
    fill: motif.year,
    align: "end",
  };
  return { ...STAMP, shapes: [shadow, sheet, picture, ...(width < NAMED ? [] : [year]), ...caption(item, width)] };
}
