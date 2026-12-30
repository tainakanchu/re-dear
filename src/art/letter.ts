/** The image: one canvas for the preview and for the export. */
import { LIMITS, type ImageDesign, type ImageSize } from "../../shared/types.ts";
import { formatDate } from "../lib/format.ts";
import { twoLines } from "../lib/phrases.ts";
import { ensureFonts, fonts, type Font } from "./fonts.ts";
import { layoutStamps, layoutStrip, type PlacedStamp, type Rect, type Zone } from "./layout.ts";
import { letterText } from "./messages.ts";
import { layoutNights, WITH_STAMPS } from "./nights.ts";
import { palette, SHADOW } from "./palette.ts";
import { blackAndWhite } from "./photo.ts";
import { drawScene, type Context2D, type Scene } from "./scene.ts";
import { monthDay, printScene, STAMP, stampName, stampScene, waitingScene, type StampItem } from "./stamp.ts";
import { measureWith, write, type Line } from "./typeset.ts";

export interface LetterOptions {
  /** Oldest first. On the cover they stand in one row, which five of them fill. */
  items: readonly StampItem[];
  /** For the stamp letter: shows somebody could not go to, oldest first. */
  missed?: readonly StampItem[];
  name: string;
  design: ImageDesign;
  size: ImageSize;
  /** For the cover; without it the cover asks for one. */
  photo?: ImageBitmap;
  /** Address of the page, for the footer line. */
  siteLabel: string;
}

const LEFT = 100;
const RIGHT = 980;

export interface Page {
  width: number;
  height: number;
  paper: Rect;
  /** Baselines. */
  greeting: number;
  signature: number;
  footer: number;
  /** Between greeting and signature. */
  zone: Zone;
  /** Upper edge of the envelope at the sides and in the middle. */
  pocket: [side: number, middle: number];
}

/** Instagram covers the top and the bottom 250 px of a story: only paper and envelope there. */
export const PAGES: Record<ImageSize, Page> = {
  story: {
    width: 1080,
    height: 1920,
    paper: { x: 56, y: 130, w: 968, h: 1790 },
    greeting: 334,
    signature: 1548,
    footer: 1655,
    zone: { x: 104, y: 380, w: 872, h: 990, bleed: 78 },
    pocket: [1704, 1880],
  },
  feed: {
    width: 1080,
    height: 1350,
    paper: { x: 56, y: 56, w: 968, h: 1294 },
    greeting: 174,
    signature: 1154,
    footer: 1252,
    zone: { x: 104, y: 218, w: 872, h: 770, bleed: 66 },
    pocket: [1282, 1350],
  },
};

export const imageSize = (size: ImageSize): { width: number; height: number } => {
  const { width, height } = PAGES[size];
  return { width, height };
};

export function polygon(ctx: Context2D, color: string, ...points: number[]): void {
  ctx.beginPath();
  for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i]!, points[i + 1]!);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function drawGround(ctx: Context2D, { width, height }: Page): void {
  ctx.fillStyle = palette.salmon;
  ctx.fillRect(0, 0, width, height);
}

function drawPaper(ctx: Context2D, { paper }: Page): void {
  ctx.fillStyle = SHADOW;
  ctx.fillRect(paper.x + 6, paper.y + 8, paper.w, paper.h);
  ctx.fillStyle = palette.paper;
  ctx.fillRect(paper.x, paper.y, paper.w, paper.h);
}

/** The front of the envelope, over the lower end of the paper. */
export function drawPocket(ctx: Context2D, { width, height, pocket: [side, middle] }: Page): void {
  const flaps = (color: string, up: number) =>
    polygon(ctx, color, 0, side - up, width / 2, middle - up, width, side - up, width, height, 0, height);
  flaps(SHADOW, 12);
  flaps(palette.salmonDeep, 0);
  const tip = middle - (middle - side) * 0.42;
  ctx.beginPath();
  ctx.moveTo(-40, height + 10);
  ctx.lineTo(width / 2 - 60, tip + 14);
  ctx.quadraticCurveTo(width / 2, tip, width / 2 + 60, tip + 14);
  ctx.lineTo(width + 40, height + 10);
  ctx.closePath();
  ctx.fillStyle = palette.salmon;
  ctx.fill();
}

/** The drawing of a stamp that lies on the image at this width. */
export const placedScene = (item: StampItem, { w }: PlacedStamp): Scene => stampScene(item, "on", w);

function drawStamps(ctx: Context2D, items: readonly StampItem[], placed: readonly PlacedStamp[]): void {
  const byId = new Map(items.map((item) => [item.id, item]));
  for (const stamp of placed) {
    const { id, x, y, w, angle } = stamp;
    drawScene(ctx, placedScene(byId.get(id)!, stamp), { x, y, scale: w / STAMP.width, angle });
  }
}

/** A letter without stamps shows where the first one will go. */
function drawWaiting(ctx: Context2D, { x, y, w, h }: Rect): void {
  const scale = Math.min((h * 0.9) / STAMP.height, w / STAMP.width);
  drawScene(ctx, waitingScene, { x: x + (w - STAMP.width * scale) / 2, y: y + (h - STAMP.height * scale) / 2, scale, angle: 2 });
}

interface Signature {
  /** The name. */
  lines: string[];
  size: number;
  leading: number;
  /** From the last line of the name up to the baseline of the closing. */
  rise: number;
}

const SIGNATURE_WIDTH = 520;

/** Long names shrink first and then take a second line. */
function setSignature(ctx: Context2D, name: string, ruled = false): Signature {
  const measure = measureWith(ctx);
  const width = SIGNATURE_WIDTH;
  const full = 46;
  const signed = [...name].slice(0, LIMITS.name).join("").trim() || letterText.someone;
  const single = Math.min(full, (full * width) / measure(signed, fonts.hand, full));
  const lines = single >= 34 ? [signed] : twoLines(signed, (text) => measure(text, fonts.hand, full));
  const longest = Math.max(...lines.map((text) => measure(text, fonts.hand, 40)));
  const size = single >= 34 ? single : Math.max(34, Math.min(40, (40 * width) / longest));
  const leading = size * 1.25;
  // The y of the closing hangs down to the name. Two lines leave no room to lift it, and on ruled paper it has its line.
  const rise = lines.length === 1 && !ruled ? 78 : (lines.length - 1) * leading + 68;
  return { lines, size, leading, rise };
}

/** The closing and the name, set to the right. */
function signatureLines({ lines, size, leading, rise }: Signature, baseline: number): { name: Line[]; closing: Line } {
  return {
    name: lines.map((text, i) => {
      const y = baseline - (lines.length - 1 - i) * leading;
      return { text, font: fonts.hand, size, x: RIGHT, y, align: "right", maxWidth: SIGNATURE_WIDTH };
    }),
    closing: { text: letterText.closing, font: fonts.latinHand, size: 64, x: RIGHT, y: baseline - rise, align: "right" },
  };
}

function drawSignature(ctx: Context2D, signature: Signature, baseline: number): void {
  const { name, closing } = signatureLines(signature, baseline);
  for (const line of [...name, closing]) write(ctx, line);
}

function drawFooter(ctx: Context2D, siteLabel: string, baseline: number): void {
  const { page, unofficial } = letterText.footer;
  const small = { font: fonts.serif, size: 24 };
  write(ctx, { ...small, text: page, x: LEFT, y: baseline - 33 });
  write(ctx, { ...small, text: unofficial, x: LEFT, y: baseline });
  write(ctx, { ...small, text: siteLabel, x: RIGHT, y: baseline, align: "right", maxWidth: 640 });
}

const greetingLine = (baseline: number, size = 100): Line => ({
  text: letterText.greeting,
  font: fonts.latinHand,
  size,
  x: LEFT - 4,
  y: baseline,
});

const drawGreeting = (ctx: Context2D, baseline: number, size?: number) => write(ctx, greetingLine(baseline, size));

const idsOf = (items: readonly StampItem[]) => items.map(({ id }) => id);

/** From one line of the thanks to the next. */
const LEADING = 54;

/** The thanks, line by line. What the pale prints are stands before the last one, in the same grey. */
function thanksLines({ missed = [], size }: LetterOptions): Omit<Line, "y">[] {
  const { thanks, missed: about } = letterText;
  const ink = (text: string) => ({ text, font: fonts.hand, size: 38, x: LEFT });
  const grey = (text: string) => ({ ...ink(text), color: palette.grey });
  if (missed.length === 0) return thanks.map(ink);
  const [evenings, kept, goodbye] = thanks;
  const [nights, places] = missed.length === 1 ? about.night : about.nights;
  // A post is low. With a whole sentence on each line, the stamps have as much room there as without the prints.
  return size === "feed"
    ? [ink(evenings + kept), grey(nights + places), ink(goodbye)]
    : [ink(evenings), ink(kept), grey(nights), grey(places), ink(goodbye)];
}

/** The places on the stamp letter of all nights, been to or not, in the order of their dates; the topmost last. */
function layoutOf(options: LetterOptions): PlacedStamp[] {
  const { items, missed = [], size } = options;
  const { zone } = PAGES[size];
  const nights = [...items, ...missed].sort((a, b) => a.date.localeCompare(b.date));
  const more = thanksLines(options).length - letterText.thanks.length;
  return layoutStamps(idsOf(nights), { ...zone, h: zone.h - more * LEADING });
}

/** Where the stamps are on the stamp letter, the topmost last. */
export function stampPlaces(options: LetterOptions): PlacedStamp[] {
  const missed = idsOf(options.missed ?? []);
  return layoutOf(options).filter(({ id }) => !missed.includes(id));
}

/** Of the size of a stamp, so that a stamp covers the print it is put on, and none of the words of the one beside it. */
const PRINT = 0.9;

/** Where the pale prints are, upright because they come with the paper. */
export function missedPlaces(options: LetterOptions): PlacedStamp[] {
  const missed = idsOf(options.missed ?? []);
  if (missed.length === 0) return [];
  return layoutOf(options).flatMap(({ id, x, y, w, h }) => {
    if (!missed.includes(id)) return [];
    const [dx, dy] = [(w * (1 - PRINT)) / 2, (h * (1 - PRINT)) / 2];
    return [{ id, x: x + dx, y: y + dy, w: w * PRINT, h: h * PRINT, angle: 0 }];
  });
}

/** What is written and stuck on the stamp letter. */
export interface StampLetter {
  greeting: Line;
  thanks: Line[];
  closing: Line;
  name: Line[];
  /** The topmost last. */
  stamps: PlacedStamp[];
}

export function stampLetter(ctx: Context2D, options: LetterOptions, page: Page): StampLetter {
  const { closing, name } = signatureLines(setSignature(ctx, options.name), page.signature);
  const lines = thanksLines(options);
  const measure = measureWith(ctx);
  const widest = (some: readonly Omit<Line, "y">[]) =>
    Math.max(...some.map(({ text, font, size, maxWidth = Infinity }) => Math.min(maxWidth, measure(text, font, size))));
  // A whole sentence is so long that it could reach the closing, or the upper line of a name in two.
  const room = RIGHT - LEFT - widest(name.length > 1 ? [closing, ...name] : [closing]) - 45;
  const share = Math.min(1, room / widest(lines));
  return {
    greeting: greetingLine(page.greeting),
    thanks: lines.map((line, i) => ({
      ...line,
      size: line.size * share,
      y: page.signature - (lines.length - 1 - i) * LEADING,
    })),
    closing,
    name,
    stamps: stampPlaces(options),
  };
}

/** What is on the paper before anything is written by hand. */
function drawPrints(ctx: Context2D, options: LetterOptions): void {
  const items = new Map(options.missed?.map((item) => [item.id, item]));
  for (const { id, x, y, w } of missedPlaces(options)) {
    drawScene(ctx, printScene(items.get(id)!, w), { x, y, scale: w / STAMP.width });
  }
}

function drawStampLetter(ctx: Context2D, options: LetterOptions, page: Page): PlacedStamp[] {
  const { greeting, thanks, name, closing, stamps } = stampLetter(ctx, options, page);
  drawPrints(ctx, options);
  for (const line of [greeting, ...thanks, ...name, closing]) write(ctx, line);
  if (stamps.length === 0) drawWaiting(ctx, page.zone);
  return stamps;
}

function drawRules(ctx: Context2D, baselines: readonly number[]): void {
  ctx.fillStyle = palette.salmon;
  for (const y of baselines) ctx.fillRect(LEFT, Math.round(y + 13), RIGHT - LEFT, 2);
}

/** Stamps narrower than this are too small to be worth a place below the list. */
const SMALLEST_STAMP = 116;

/** The list of nights and, if a short list leaves room, the stamps themselves below it, with some air under them. */
function layoutList(ctx: Context2D, items: readonly StampItem[], area: Rect, air: number) {
  const attempts = (items.length > WITH_STAMPS ? [Infinity] : [Infinity, 36, 32, 28]).map((largest) => {
    const list = layoutNights(items, area, measureWith(ctx), largest);
    const top = area.y + list.height + 40;
    const free = { x: LEFT + 4, y: top, w: RIGHT - LEFT - 8, h: area.y + area.h - top - air, bleed: 0 };
    const placed = items.length > WITH_STAMPS || free.h < 200 ? [] : layoutStamps(idsOf(items), free);
    return { list, free, placed: (placed[0]?.w ?? 0) < SMALLEST_STAMP ? [] : placed };
  });
  return attempts.find(({ placed }) => placed.length > 0) ?? attempts[0]!;
}

function drawWrittenLetter(ctx: Context2D, { items, name, size: format }: LetterOptions, page: Page): PlacedStamp[] {
  const { opening, nights, night, ending } = letterText.letter;
  const [thanks] = nights;
  const paragraphs = [opening, items.length === 0 ? [thanks] : items.length === 1 ? night : nights];
  // With a short list a story has room for large lines, a sentence on each.
  const roomy = format === "story" && items.length <= 6;
  const size = roomy ? 44 : 37;
  const leading = roomy ? 70 : 60;
  const body = roomy ? paragraphs.flat() : paragraphs.map((sentences) => sentences.join(""));
  const top = page.greeting + 26;
  const baselines = body.map((_, i) => top + (i + 1) * leading);
  const listTop = top + body.length * leading + (roomy ? 6 : 14);
  const signature = setSignature(ctx, name, true);
  // The closing is about 60 high.
  const area = { x: LEFT, y: listTop, w: RIGHT - LEFT, h: page.signature - signature.rise - 60 - listTop };
  const { list, free, placed } = layoutList(ctx, items, area, leading);
  const listBottom = listTop + list.height;
  const rest = page.signature - listBottom;
  const steps = Math.max(1, Math.round(rest / leading));
  const blank = Array.from({ length: steps }, (_, i) => listBottom + ((i + 1) * rest) / steps);
  drawRules(ctx, [...baselines, ...list.rules, ...blank]);

  drawGreeting(ctx, page.greeting);
  body.forEach((text, i) => write(ctx, { text, font: fonts.hand, size, x: LEFT, y: baselines[i]!, maxWidth: RIGHT - LEFT }));
  for (const line of list.lines) write(ctx, line);
  write(ctx, { text: ending, font: fonts.hand, size: 42, x: LEFT, y: page.signature });
  drawSignature(ctx, signature, page.signature);
  if (items.length === 0) drawWaiting(ctx, free);
  return placed;
}

/** An album page with its photo corners, waiting for a picture. */
function drawPhotoCorners(ctx: Context2D, { x, y, w, h }: Rect): void {
  ctx.fillStyle = palette.mist;
  ctx.fillRect(x, y, w, h);
  const inset = 70;
  const side = 96;
  for (const [cornerX, right] of [[x + inset, 1], [x + w - inset, -1]] as const) {
    for (const [cornerY, down] of [[y + inset, 1], [y + h - inset - 60, -1]] as const) {
      polygon(ctx, palette.paper, cornerX, cornerY, cornerX + side * right, cornerY, cornerX, cornerY + side * down);
    }
  }
  const { choosePhoto, photoStays } = letterText.cover;
  const middle = { x: x + w / 2, align: "center" } as const;
  write(ctx, { ...middle, text: choosePhoto, font: fonts.bold, size: 48, y: y + h * 0.45 });
  write(ctx, { ...middle, text: photoStays, font: fonts.serif, size: 30, y: y + h * 0.45 + 56 });
}

function drawCover(ctx: Context2D, { items, name, photo }: LetterOptions, page: Page): PlacedStamp[] {
  const { paper } = page;
  const frame = { x: paper.x, y: paper.y, w: paper.w, h: page.signature - 446 - paper.y };
  if (photo) ctx.drawImage(blackAndWhite(photo, frame.w, frame.h), frame.x, frame.y);
  else drawPhotoCorners(ctx, frame);

  const placed = layoutStrip(idsOf(items), { x: LEFT, y: frame.y + frame.h - 170, w: RIGHT - LEFT, h: 310 });
  const signature = setSignature(ctx, name);
  drawSignature(ctx, signature, page.signature);
  drawGreeting(ctx, page.signature - Math.max(200, signature.rise + 102), 72);
  return placed;
}

/** Everything `renderLetter` will write, by font. */
export function letterTexts({ items, missed = [], name, design, siteLabel }: LetterOptions): Map<Font, string> {
  const { greeting, closing, someone, thanks, missed: about, letter, cover, footer } = letterText;
  const nights = [...items, ...missed];
  const dates = nights.map(({ date }) => formatDate(date) + monthDay(date)).join("");
  const cities = nights.map(({ city }) => city).join("");
  const names = nights.map((item) => item.name + stampName(item)).join("");
  const pale = missed.map(stampName).join("");
  const byDesign = {
    stamps: [...thanks, ...(missed.length > 0 ? [...about.nights, ...about.night] : [])].join(""),
    letter: Object.values(letter).flat().join("") + dates + cities + names,
    cover: "",
  };
  return new Map<Font, string>([
    [fonts.bold, `${dates}${cities}${names}…` + (design === "cover" ? cover.choosePhoto : "")],
    [fonts.serif, dates + cities + pale + footer.page + footer.unofficial + siteLabel + (design === "cover" ? cover.photoStays : "")],
    [fonts.hand, `${name}${someone}…${byDesign[design]}`],
    [fonts.latinHand, greeting + closing],
  ]);
}

/** Wait for this before the first `renderLetter`; false when a font could not be had in time. */
export const loadLetterFonts = (options: LetterOptions, timeout?: number): Promise<boolean> =>
  ensureFonts(letterTexts(options), timeout);

const WRITE = { stamps: drawStampLetter, letter: drawWrittenLetter, cover: drawCover } as const;

/** The paper with everything on it but the stamps; returns where these go, the topmost last. */
export function drawSheet(ctx: Context2D, options: LetterOptions): PlacedStamp[] {
  const page = PAGES[options.size];
  drawPaper(ctx, page);
  const stamps = WRITE[options.design](ctx, options, page);
  drawFooter(ctx, options.siteLabel, page.footer);
  return stamps;
}

/** The paper before anything is written by hand: only what is printed is there. */
export function drawBlankSheet(ctx: Context2D, options: LetterOptions): void {
  const page = PAGES[options.size];
  drawPaper(ctx, page);
  drawPrints(ctx, options);
  drawFooter(ctx, options.siteLabel, page.footer);
}

/** Draws on a canvas of `imageSize(options.size)`; returns where the stamps are, the topmost last. */
export function renderLetter(ctx: Context2D, options: LetterOptions): { stamps: PlacedStamp[] } {
  const page = PAGES[options.size];
  ctx.save();
  drawGround(ctx, page);
  const stamps = drawSheet(ctx, options);
  drawStamps(ctx, options.items, stamps);
  drawPocket(ctx, page);
  ctx.restore();
  return { stamps };
}
