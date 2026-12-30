/** What is written and put on the sheet that comes out of the envelope when the page is opened. */
import { restingPose } from "../../art/landing.ts";
import type { PlacedStamp } from "../../art/layout.ts";
import { drawBlankSheet, PAGES, stampLetter } from "../../art/letter.ts";
import { seeded } from "../../art/stamp.ts";
import { createWriting, type Writing } from "../../art/writing.ts";
import type { Options } from "./letter.ts";
import { canvasFor, WIDTH } from "./pages.ts";
import type { Track } from "./tracks.ts";

/** A line that is being written; times in ms. */
export interface Word {
  writing: Writing;
  begin: number;
  duration: number;
}

/** The first stamp leaves the hand at this time; however many there are, the last one follows before `STAMPS_MS` are over. */
const STAMPS_AT = 1450;
const STAMPS_MS = 660;

export interface FirstLetter {
  /** The paper before anybody has written on it. */
  sheet: HTMLCanvasElement;
  words: readonly Word[];
  stamps: readonly PlacedStamp[];
  tracks: readonly (readonly [id: string, track: Track])[];
}

/** Everything the stamp letter needs to be written before one's eyes on a canvas `width` wide. All times count from 0. */
export function writeFirstLetter(options: Options, width: number): FirstLetter {
  const page = PAGES[options.size];
  const [sheet, ctx] = canvasFor(page, width);
  drawBlankSheet(ctx, options);
  const { greeting, thanks, closing, name, stamps } = stampLetter(ctx, options, page);
  const write = (line: typeof greeting, begin: number, duration: number): Word => ({
    writing: createWriting(line, width / WIDTH),
    begin,
    duration,
  });
  const words = [
    write(greeting, 1000, 800),
    ...thanks.map((line, i) => write(line, 1700 + (i * 540) / thanks.length, 220)),
    write(closing, 1750, 500),
    ...name.map((line) => write(line, 2230, 200)),
  ];
  const step = Math.min(220, STAMPS_MS / stamps.length);
  const tracks = stamps.map((place, i) => {
    const to = restingPose(place);
    // They come from the hand of the writer, who sits below the picture.
    const x = WIDTH * (0.6 + seeded(place.id, "from") * 0.15);
    const from = { x, y: page.height + to.w, w: to.w, angle: to.angle + 16, lift: 1, alpha: 1 };
    return [place.id, { way: "land", from, to, begin: STAMPS_AT + i * step }] as const;
  });
  return { sheet, words, stamps, tracks };
}
