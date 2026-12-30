/**
 * The stamp letter as a short film in stop motion: the envelope opens, the sheet comes out and is written, stamped and
 * signed, and at the end stands exactly the picture that `renderLetter` draws. One stamp makes a film as long as a
 * hundred do.
 */
import { drawEnvelope, moveEnvelope } from "./envelope.ts";
import { cssFont, ensureFonts, fonts, type Font } from "./fonts.ts";
import { drawStamp, landing, pictureOfStamp, restingPose, type StampPose } from "./landing.ts";
import type { PlacedStamp, Rect } from "./layout.ts";
import {
  drawBlankSheet,
  drawGround,
  drawPocket,
  letterTexts,
  PAGES,
  placedScene,
  renderLetter,
  stampLetter,
  type LetterOptions,
  type StampLetter,
} from "./letter.ts";
import { letterText } from "./messages.ts";
import { palette } from "./palette.ts";
import { drawScene, type Context2D } from "./scene.ts";
import { BEAT, landingOrder, landingTimes, overlap, POSE } from "./score.ts";
import { seeded, STAMP } from "./stamp.ts";
import { write, type Line } from "./typeset.ts";
import { createWriting } from "./writing.ts";

export interface Film {
  /** Seconds. */
  duration: number;
  /** Draws in the coordinates of the full image; any moment, in any order. */
  drawFrame(ctx: Context2D, seconds: number): void;
  /** The finished letter, which stands at the end; drawn when it is first asked for. */
  readonly still: HTMLCanvasElement;
  /** Gives the memory of its pictures back; after that it cannot be drawn. */
  release(): void;
}

type Span = readonly [from: number, to: number];

const page = PAGES.story;

// An odd number of poses for the flap: with an even one it would stand on its edge in the middle and not be seen.
const OPENING: { flap: Span; sheet: Span } = { flap: [3 * POSE, 10 * POSE], sheet: [9 * POSE, 19 * POSE] };
const GREETING: Span = [19 * POSE, 34 * POSE];
/** From here on nothing moves. */
const STILL = 13.5 * BEAT;
const END = 16 * BEAT;

const progress = (time: number, [from, to]: Span) => Math.min(1, Math.max(0, (time - from) / (to - from)));
const gently = (share: number) => (1 - Math.cos(Math.PI * share)) / 2;
/** Times are sums of poses, which floating point numbers cannot hold exactly. */
const reached = (time: number, moment: number) => time > moment - 1e-6;

/** The film is always the stamp letter as a story. */
const asStory = (options: LetterOptions): LetterOptions => ({ ...options, design: "stamps", size: "story" });

/** Wait for this before `createFilm`; false when a font could not be had in time. */
export function loadFilmFonts(options: LetterOptions): Promise<boolean> {
  const texts = letterTexts(asStory(options));
  const add = (font: Font, text: string) => texts.set(font, (texts.get(font) ?? "") + text);
  add(fonts.bold, letterText.film.title);
  add(fonts.latinHand, letterText.film.byHand);
  return ensureFonts(texts);
}

/** The title of the page on the front of the envelope, and as much of the pen stroke under it as `stroke` says. */
function drawInscription(ctx: Context2D, stroke: number): void {
  const { title, byHand } = letterText.film;
  const [large, small, gap] = [112, 80, 32];
  ctx.font = cssFont(fonts.bold, large);
  const titleWidth = ctx.measureText(title).width + gap;
  ctx.font = cssFont(fonts.latinHand, small);
  const width = titleWidth + ctx.measureText(byHand).width;
  const x = (page.width - width) / 2;
  const y = page.pocket[0] + 634;
  write(ctx, { text: title, font: fonts.bold, size: large, x, y });
  ctx.save();
  ctx.translate(x + titleWidth, y);
  ctx.rotate((-5 * Math.PI) / 180);
  write(ctx, { text: byHand, font: fonts.latinHand, size: small, x: 0, y: 0 });
  ctx.restore();

  if (stroke <= 0) return;
  ctx.beginPath();
  const points = 48;
  for (let i = 0; i <= points; i++) {
    const t = (stroke * i) / points;
    // A little curved, and rising to the right with the writing.
    ctx.lineTo(x + 4 + width * t, y + 43 - 17 * t * t - 10 * Math.sin(Math.PI * t) + 8 * Math.sin(1.8 * Math.PI * t) * (1 - t));
  }
  ctx.strokeStyle = palette.ink;
  ctx.lineWidth = 4.6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
}

/** How the closed envelope lies in the middle of the picture. */
const TILT = -7;

/** The closed envelope, as the film begins; `stroke` is how much of the line under the title is drawn. */
export function drawClosed(ctx: Context2D, stroke: number): void {
  drawGround(ctx, page);
  ctx.save();
  moveEnvelope(ctx, page, 1, TILT);
  drawEnvelope(ctx, page, { flap: 0, out: 0 }, () => {});
  drawInscription(ctx, stroke);
  ctx.restore();
}

/** The words that follow the stamps, line after line; with few stamps the pen has more time. */
function closingWords({ thanks, closing, name }: StampLetter, from: number): { line: Line; span: Span }[] {
  const lines = [
    ...thanks.map((line) => ({ line, effort: line.text.length })),
    { line: closing, effort: 17 },
    ...name.map((line) => ({ line, effort: Math.min(6, 2 + line.text.length) })),
  ];
  const pace = (STILL - from) / lines.reduce((sum, { effort }) => sum + effort, 0);
  let time = from;
  return lines.map(({ line, effort }) => {
    const span: Span = [time, time + effort * pace * 0.94];
    time += effort * pace;
    return { line, span };
  });
}

/** Every stamp comes from the hand of the writer, who sits below the picture. */
const inHand = ({ id, w, h, angle }: PlacedStamp): StampPose => ({
  x: page.width * 0.62 + seeded(id, "from") * 160,
  y: page.height + h * 0.75,
  w,
  angle: angle + 16 + seeded(id, "turn") * 14,
  lift: 1,
});

/** How far the shadow of a stamp reaches beyond its edge at most. */
const shade = ({ w }: PlacedStamp) => w * 0.03;

/** The whole pixels around a stamp that lies on the letter, with its shadow. */
function around(place: PlacedStamp): Rect {
  const { x, y, w, h, angle } = place;
  const turn = (Math.abs(angle) * Math.PI) / 180;
  const halfX = (w * Math.cos(turn) + h * Math.sin(turn)) / 2 + shade(place);
  const halfY = (w * Math.sin(turn) + h * Math.cos(turn)) / 2 + shade(place);
  const [left, top] = [Math.floor(x + w / 2 - halfX), Math.floor(y + h / 2 - halfY)];
  return { x: left, y: top, w: Math.ceil(2 * halfX) + 1, h: Math.ceil(2 * halfY) + 1 };
}

/** The small irregularities of a hand, other ones in every pose. */
const hand = (pose: number, what: string, amount: number) => seeded(`${what}${pose}`) * amount;

/** Made when it is first needed, so that the work is spread over the film. */
function once<T extends object>(make: () => T): () => T {
  let made: T | undefined;
  return () => (made ??= make());
}

function blankCanvas(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = Object.assign(document.createElement("canvas"), { width: page.width, height: page.height });
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No canvas");
  return [canvas, ctx];
}

export function createFilm(options: LetterOptions): Film {
  const story = asStory(options);
  /** Whatever lies or stands still by now. */
  const [table, tableContext] = blankCanvas();
  const canvases = [table];
  const still = once(() => {
    const [canvas, ctx] = blankCanvas();
    canvases.push(canvas);
    renderLetter(ctx, story);
    return canvas;
  });
  const letter = stampLetter(tableContext, story, page);

  const items = new Map(story.items.map((item) => [item.id, item]));
  const count = letter.stamps.length;
  const times = landingTimes(count);
  const flights = landingOrder(letter.stamps).map((place, i) => {
    const land = times[i]!;
    // The faster the stamps follow each other, the shorter is the way that can be seen; a single one may take its time.
    const gap = Math.round((land - (times[i - 1] ?? 0)) / POSE);
    const poses = (gap > 3 ? 4 : gap > 2 ? 3 : 2) + (count === 1 ? 2 : 0);
    const scene = placedScene(items.get(place.id)!, place);
    return {
      place,
      /** The higher, the further up it lies. */
      layer: letter.stamps.indexOf(place),
      scene,
      stamp: once(() => {
        const stamp = pictureOfStamp(scene, place.w * 1.06);
        canvases.push(stamp.picture);
        return stamp;
      }),
      from: inHand(place),
      rest: restingPose(place),
      span: [land - poses * POSE, land] as Span,
      // It is straightened once more after it was put down.
      settled: land + POSE,
    };
  });

  // The fewer stamps there are, the longer one may look at them before the pen goes on.
  const pause = Math.max(1.5, 6 - count) * POSE;
  const words = [
    { line: letter.greeting, span: GREETING },
    ...closingWords(letter, (times.at(-1) ?? GREETING[1]) + pause),
  ].map((word) => ({ ...word, writing: once(() => createWriting(word.line)) }));

  let [settledWords, settledStamps] = [0, 0];
  /** The table without stamps. */
  function drawPaper(): void {
    drawGround(tableContext, page);
    drawBlankSheet(tableContext, page, story.siteLabel);
    drawPocket(tableContext, page);
    for (const { line } of words.slice(0, settledWords)) write(tableContext, line);
  }
  drawPaper();

  type Flight = (typeof flights)[number];
  const drawPlaced = ({ scene, place: { x, y, w, angle } }: Flight) =>
    drawScene(tableContext, scene, { x, y, scale: w / STAMP.width, angle });

  /** Puts a stamp down where the letter has it: on top, or with its border under those of neighbours that were faster. */
  function putDown(flight: Flight, lying: readonly Flight[]): void {
    const { place, layer } = flight;
    if (!lying.some((other) => other.layer > layer && overlap(other.place, place, -shade(place)))) {
      drawPlaced(flight);
      return;
    }
    // Everything around it is drawn once more, in the order of the letter.
    const { x, y, w, h } = around(place);
    tableContext.save();
    tableContext.beginPath();
    tableContext.rect(x, y, w, h);
    tableContext.clip();
    drawPaper();
    for (const each of [...lying, flight].sort((a, b) => a.layer - b.layer)) drawPlaced(each);
    tableContext.restore();
  }

  function settle(time: number, seconds: number): void {
    const wordsNow = words.filter(({ span }) => reached(seconds, span[1])).length;
    const stampsNow = flights.filter(({ settled }) => reached(time, settled)).length;
    if (wordsNow < settledWords || stampsNow < settledStamps) {
      // Someone has gone back in time.
      [settledWords, settledStamps] = [0, 0];
      drawPaper();
    }
    for (const { line } of words.slice(settledWords, wordsNow)) write(tableContext, line);
    settledWords = wordsNow;
    for (; settledStamps < stampsNow; settledStamps++) putDown(flights[settledStamps]!, flights.slice(0, settledStamps));
  }

  function drawOpening(ctx: Context2D, time: number, pose: number): void {
    const flap = gently(progress(time, OPENING.flap));
    const out = gently(progress(time, OPENING.sheet));
    const held = out > 0 ? 1 : 0;
    drawGround(ctx, page);
    ctx.save();
    moveEnvelope(ctx, page, 1 - out, TILT * (1 - out) + held * hand(pose, "tilt", 0.5));
    ctx.translate(held * hand(pose, "x", 4), held * hand(pose, "y", 4));
    drawEnvelope(ctx, page, { flap, out }, () => drawBlankSheet(ctx, page, story.siteLabel));
    drawInscription(ctx, 1);
    ctx.restore();
  }

  return {
    duration: END,
    get still() {
      return still();
    },
    drawFrame(ctx, seconds) {
      if (reached(seconds, STILL)) {
        ctx.drawImage(still(), 0, 0);
        return;
      }
      // Paper moves one pose after the other, while the pen runs on.
      const pose = Math.floor(seconds / POSE + 1e-6);
      const time = pose * POSE;
      if (!reached(time, OPENING.sheet[1])) {
        drawOpening(ctx, time, pose);
        return;
      }
      settle(time, seconds);
      ctx.drawImage(table, 0, 0);
      for (const { writing, span } of words.slice(settledWords)) {
        if (seconds > span[0]) writing().draw(ctx, progress(seconds, span));
      }
      for (const { place, stamp, from, rest, span } of flights.slice(settledStamps)) {
        if (reached(span[0], time)) continue;
        const done = progress(time, span);
        const held = landing(from, rest, done);
        held.angle += seeded(place.id, "put") * 2.4 + (done < 0.99 ? hand(pose, place.id, 2) : 0);
        drawStamp(ctx, stamp(), held);
      }
    },
    release() {
      for (const canvas of canvases) canvas.width = canvas.height = 0;
    },
  };
}
