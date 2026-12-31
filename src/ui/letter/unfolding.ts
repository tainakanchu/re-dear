/**
 * The letter on the cover while the scroll unfolds it: the flap opens, the folded sheet rises and is pulled open, and
 * the stamp letter is written, stamped and signed before one's eyes. Any moment of it can be drawn, in any order.
 */
import { drawEnvelope, FLAP, foldOf, HEIGHT, layEnvelope } from "../../art/envelope.ts";
import { drawCreases, drawFolded, edgeAt, type FoldedState } from "../../art/fold.ts";
import { drawStamp, landing, restingPose } from "../../art/landing.ts";
import type { PlacedStamp } from "../../art/layout.ts";
import {
  drawBlankSheet,
  drawGround,
  PAGES,
  renderLetter,
  stampLetter,
  type Page,
  type StampLetter,
} from "../../art/letter.ts";
import { gently, progress, type Span } from "../../art/span.ts";
import { seeded } from "../../art/stamp.ts";
import { write, type Line } from "../../art/typeset.ts";
import { createWriting, type Writing } from "../../art/writing.ts";
import type { Options } from "./letter.ts";
import { canvasFor, drawPaper, paperOf, WIDTH } from "./pages.ts";
import type { Pictures } from "./pictures.ts";

export interface Unfolding {
  options: Options;
  /** Of the canvas it is drawn on, in pixels. */
  width: number;
  /**
   * Draws the letter when this share of the way is done: at 0 its envelope is closed, from `STILL` on it is finished.
   * `covered` is the share of the picture, from above, that something else still lies over. The flap is open at least as
   * far as it is `lifted`.
   */
  draw: (ctx: CanvasRenderingContext2D, done: number, covered?: number, lifted?: number) => void;
  /** Makes one more thing ready that will be needed; false when there is nothing left. */
  prepare: () => boolean;
}

// What happens when, as shares of the way. Each step begins before the last one has come to an end: it is one movement.
const FLAP_OPENS: Span = [0, 0.18];
const SHEET_RISES: Span = [0.125, 0.285];
/** Not before what hangs down is clear of the pocket. */
const SHEET_OPENS: Span = [0.265, 0.555];
/** The upper part of the sheet hardly leans any more when the pen begins to write on it. */
const GREETING: Span = [0.52, 0.65];
const STAMPS: Span = [0.6, 0.87];
/** One stamp on its way from the hand to its place, at least. */
const LANDING = 0.12;
const THANKS: Span = [0.79, 0.875];
const CLOSING: Span = [0.845, 0.905];
const NAME: Span = [0.9, 0.93];
/** From here on nothing moves, so that one can look at the letter before it leaves. */
export const STILL = 0.935;
/** When a sheet lies flat that comes out written already: there is nothing else to wait for. */
const FLAT_LATE = 0.86;

const mix = (from: number, to: number, share: number) => from + (to - from) * share;

/** How far the flap, the sheet and its folds are, when the flap is `lifted` that far anyway. */
export function stateAt(done: number, flat = SHEET_OPENS[1], lifted = 0): FoldedState {
  const time = (done * SHEET_OPENS[1]) / flat;
  return {
    flap: Math.max(lifted, gently(progress(time, FLAP_OPENS))),
    out: gently(progress(time, SHEET_RISES)),
    // It swings evenly, which looks slow at both ends; at the beginning it goes on from the rising.
    spread: progress(time, SHEET_OPENS) ** 0.8,
  };
}

/** The closed envelope is a little further away and a little askew. */
const SIZE = 0.8;
const TILT = -6;
/**
 * So much of the picture has to be free, from below, before the flap opens: then one sees that it is an envelope, and the
 * flap does not get under what still lies over the picture.
 */
export const ROOM = 840;

/** The larger of two numbers, but without a corner where one overtakes the other: they mix when they are so `near`. */
const atLeast = (a: number, b: number, near: number) =>
  Math.max(a, b) + Math.max(0, near - Math.abs(a - b)) ** 2 / (4 * near);

/**
 * Where the fold of the closed envelope is on the image: in the middle, with room for its flap. When something lies over
 * the upper part of the picture, down to `covered`, it comes up below that to a place near the lower edge.
 */
export function closedAt({ height }: Page, covered?: number): number {
  if (covered === undefined) return Math.max((height - SIZE * HEIGHT) / 2, SIZE * FLAP + 40);
  return atLeast(covered + 98, height - SIZE * HEIGHT - 20, 300);
}

/**
 * How the envelope lies. The further the sheet comes out of it, the further down it goes from where it was `closed`: so
 * the two move apart evenly, until both are where the picture has them.
 */
export function placeOf(page: Page, state: FoldedState, closed: number): { fold: number; tilt: number; size: number } {
  const fold = foldOf(page);
  const size = mix(SIZE, 1, gently(state.spread));
  const out = Math.max(0, (size * (fold - edgeAt(page, state))) / (fold - page.paper.y));
  return { fold: mix(closed, fold, out), tilt: TILT * (1 - out) ** 3, size };
}

/** The paper before anybody has written on it, or the finished one. */
function sheetOf(options: Options, page: Page, width: number): HTMLCanvasElement {
  const [canvas, ctx] = canvasFor(page, width);
  if (options.design === "stamps") {
    drawBlankSheet(ctx, options);
    return canvas;
  }
  renderLetter(ctx, options);
  return paperOf(canvas, page, width);
}

/**
 * When number `i` of `count` stamps is on its way. However many there are, the last one lies at the end of `STAMPS`. Few of
 * them take their time: each leaves the hand when the one before is over its place.
 */
export function landingOf(i: number, count: number): Span {
  const all = STAMPS[1] - STAMPS[0];
  const flight = Math.max(LANDING, all / (0.4 + 0.6 * count));
  const begin = STAMPS[0] + (i * (all - flight)) / Math.max(1, count - 1);
  return [begin, begin + flight];
}

interface Word {
  line: Line;
  span: Span;
}

/** One line after the other within a span. */
function inTurn(lines: readonly Line[], [from, to]: Span): Word[] {
  const end = (i: number) => mix(from, to, i / lines.length);
  return lines.map((line, i) => ({ line, span: [end(i), end(i + 1)] }));
}

/** What is written on the stamp letter, and when. */
const wordsOf = ({ greeting, thanks, closing, name }: StampLetter): Word[] => [
  { line: greeting, span: GREETING },
  ...inTurn(thanks, THANKS),
  { line: closing, span: CLOSING },
  ...inTurn(name, NAME),
];

export function createUnfolding(options: Options, width: number, pictures: Pictures): Unfolding {
  const page = PAGES[options.size];
  const sheet = sheetOf(options, page, width);
  const scale = width / WIDTH;
  const isBlank = options.design === "stamps";
  const flat = isBlank ? SHEET_OPENS[1] : FLAT_LATE;
  const letter = isBlank ? stampLetter(sheet.getContext("2d")!, options, page) : undefined;

  const words = letter ? wordsOf(letter) : [];
  /** The pen takes a moment to learn a line. */
  const learnt = new Map<Word, Writing>();
  function learn(word: Word): Writing {
    const writing = learnt.get(word) ?? createWriting(word.line, scale);
    learnt.set(word, writing);
    return writing;
  }

  const items = new Map(options.items.map((item) => [item.id, item]));
  const stamps = (letter?.stamps ?? []).map((place, i, { length }) => {
    // They come from the hand of the writer, who sits below the picture.
    const x = WIDTH * (0.6 + seeded(place.id, "from") * 0.15);
    const from = { x, y: page.height + place.w, w: place.w, angle: place.angle + 16, lift: 1 };
    return { place, from, to: restingPose(place), span: landingOf(i, length) };
  });
  const prepareStamp = (place: PlacedStamp) => pictures.prepare(items.get(place.id)!, place, place.w * scale, true);

  /** As far as the pen has come. */
  function drawWords(ctx: CanvasRenderingContext2D, done: number): void {
    for (const word of words) {
      const written = progress(done, word.span);
      if (written === 1) write(ctx, word.line);
      else if (written > 0) learn(word).draw(ctx, written);
    }
  }

  /** Those that lie on the sheet, or those that are held over it. */
  function drawStamps(ctx: CanvasRenderingContext2D, done: number, held: boolean): void {
    for (const { place, from, to, span } of stamps) {
      if (done <= span[0]) continue;
      const pose = landing(from, to, progress(done, span));
      if (pose.lift > 0 !== held) continue;
      prepareStamp(place);
      drawStamp(ctx, pictures.get(place.id)!, pose);
    }
  }

  // Whoever comes back from the list needs the end first. From the beginning there is time enough.
  const pieces = [
    ...stamps.map(({ place }) => () => prepareStamp(place)),
    () => pictures.finish([sheet]),
    ...[...words].reverse().map((word) => () => learn(word)),
  ];

  return {
    options,
    width,
    draw(ctx, done, covered, lifted) {
      // Exactly as large as the finished picture, down to the last pixel.
      ctx.setTransform(ctx.canvas.width / page.width, 0, 0, ctx.canvas.height / page.height, 0, 0);
      drawGround(ctx, page);
      const state = stateAt(done, flat, lifted);
      if (state.spread < 1) {
        const { fold, tilt, size } = placeOf(page, state, closedAt(page, covered && covered * page.height));
        ctx.save();
        layEnvelope(ctx, page, fold, tilt, size);
        drawFolded(ctx, page, state, sheet, () => drawWords(ctx, done));
        ctx.restore();
        return;
      }
      drawEnvelope(ctx, page, state, () => {
        drawPaper(ctx, sheet, page);
        drawCreases(ctx, page, 1 - progress(done, [flat, mix(flat, STILL, 0.6)]));
        drawWords(ctx, done);
        drawStamps(ctx, done, false);
      });
      drawStamps(ctx, done, true);
    },
    prepare() {
      pieces.shift()?.();
      return pieces.length > 0;
    },
  };
}
