/** One stamp for one show, 90 x 120 units. */
import type { Tour } from "../../shared/types.ts";
import { formatDate } from "../lib/format.ts";
import { box, fill } from "./draw.ts";
import { fonts, serifWidth, type Font } from "./fonts.ts";
import { motifById, motifs, type Motif } from "./motifs.ts";
import { palette, SHADOW } from "./palette.ts";
import type { PathShape, Scene, Shape, TextShape } from "./scene.ts";
import { balance } from "./typeset.ts";

export const STAMP = { width: 90, height: 120 } as const;
const PICTURE = { x: 8, y: 8, w: 74, h: 76 } as const;

/** What a stamp needs to know about a show; the items of a selection fit as they are. */
export interface StampItem {
  id: string;
  date: string;
  /** May be empty for a show the visitor added. */
  city: string;
  /** Venue, festival name or the visitor's own title. */
  place: string;
  /** Absent for shows the visitor added. */
  tour?: Pick<Tour, "title" | "kind" | "motif">;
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

/** 貢寮國際海洋音樂祭 2023 → 貢寮國際海洋音樂祭: the year is on the stamp already. */
export const withoutYear = (name: string): string =>
  name.replace(/[\s(（]*\b20\d\d\b[)）\s]*/gu, " ").trim() || name;

/** What follows the year of a date: 5.4, or 5月 when the visitor only remembers the month, or nothing. */
export function monthDay(date: string): string {
  const [, month, day] = date.split("-").map(Number);
  if (month === undefined) return "";
  return day === undefined ? `${month}月` : `${month}.${day}`;
}

/** The name on stamps of festivals, one-off events and shows the visitor added; the others carry the city. */
export function eventName({ place, tour }: StampItem): string | null {
  if (!tour || tour.kind === "festival") return withoutYear(place);
  return tour.kind === "milestone" ? withoutYear(tour.title) : null;
}

const CAPTION = { x: PICTURE.x, w: PICTURE.w, top: PICTURE.y + PICTURE.h, h: 28 } as const;

/** Type no smaller than this is worth a line of its own; a longer name is set in two or three lines. */
const SMALL = 9.5;

const fit = (text: string, size: number): number => Math.min(size, CAPTION.w / serifWidth(text));

const text = (font: Font, content: string, size: number, y: number, color: string = palette.ink): TextShape => ({
  kind: "text",
  text: content,
  x: CAPTION.x,
  y,
  size,
  ...font,
  fill: color,
});

function paragraph(content: string): TextShape[] {
  const options = [2, 3].map((count) => {
    const lines = balance(content, count, serifWidth);
    return { lines, size: Math.min(CAPTION.h / (count * 1.06), CAPTION.w / Math.max(...lines.map(serifWidth))) };
  });
  const { lines, size } = options.reduce((best, next) => (next.size > best.size ? next : best));
  const leading = size * 1.1;
  // Chinese characters reach from 0.86 above to 0.09 below the baseline.
  const height = leading * (lines.length - 1) + size * 0.95;
  const first = CAPTION.top + (CAPTION.h - height) / 2 + size * 0.86;
  return lines.map((line, i) => text(fonts.bold, line, size, first + i * leading));
}

function oneLine(content: string, minText: number): TextShape[] {
  const size = fit(content, Math.min(CAPTION.h, minText));
  return [text(fonts.bold, content, size, 98.6 + size * 0.36)];
}

function caption(item: StampItem, minText: number): TextShape[] {
  const date = formatDate(item.date);
  const name = eventName(item);
  if (minText > SHORT_CAPTION) {
    const line = oneLine(item.city || name || date, minText);
    if (item.city !== "" || !name) return line;
    const lines = paragraph(name);
    return lines[0]!.size > line[0]!.size ? lines : line;
  }
  const small = Math.max(10.5, minText);
  const [upper, lower] = [98.3, 110.4 + (small - 10.5) * 0.4];
  if (name === null) {
    return [text(fonts.bold, item.city, fit(item.city, Math.max(14.5, minText)), upper), text(fonts.serif, date, small, lower)];
  }
  const size = fit(name, 14.5);
  if (size < Math.max(SMALL, minText)) {
    const lines = paragraph(`${name} ${monthDay(item.date)}`);
    // A name a little below the readable size still says more than the city alone.
    return item.city === "" || lines[0]!.size > minText * 0.75 ? lines : oneLine(item.city, 20);
  }
  const second = `${item.city} ${date}`.trim();
  return [text(fonts.bold, name, size, upper), text(fonts.serif, second, fit(second, small), lower)];
}

/** From this smallest readable size on there is room for the city only. */
const SHORT_CAPTION = 14;

/** A picture that waits to be stuck on, like the pale prints in a stamp album. */
const VEIL = fill("rgba(255, 255, 255, 0.86)", box(PICTURE.x - 0.5, PICTURE.y - 0.5, PICTURE.w + 1, PICTURE.h + 1));

const pictureOf = (motif: Motif): Shape => ({
  kind: "window",
  ...PICTURE,
  side: 100,
  shapes: [fill(motif.ground, box(-2, -2, 104, 104)), ...motif.shapes],
});

/** The place where the first stamp will go, for a letter that has none yet. */
export const waitingScene: Scene = {
  ...STAMP,
  shapes: [{ ...slot, width: 0.5, dash: [2.4, 2] }, pictureOf(motifs.envelope), VEIL],
};

/**
 * `minText` is the smallest readable type size in stamp units; a stamp drawn small gets a larger,
 * shorter caption instead of a tiny one.
 */
export function stampScene(item: StampItem, state: StampState = "on", minText = 0): Scene {
  const motif = motifById(item.motif ?? item.tour?.motif ?? "postbox");
  const picture = pictureOf(motif);
  if (state === "slot") return { ...STAMP, shapes: [slot, picture, VEIL, ...caption(item, minText)] };
  const year: TextShape = {
    ...text(fonts.bold, item.date.slice(0, 4), 8, PICTURE.y + 9.4, motif.year),
    x: PICTURE.x + PICTURE.w - 3.4,
    align: "end",
  };
  return { ...STAMP, shapes: [shadow, sheet, picture, ...(minText > SHORT_CAPTION ? [] : [year]), ...caption(item, minText)] };
}
