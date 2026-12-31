/**
 * The sheet folded in three, as letters are. Its lowest part stands in the pocket, the middle one hangs down in front of
 * that, and the upper one lies on it the right way up. Pulled up by its upper edge the sheet opens: the middle part
 * swings over, the upper one leans back a little and goes along, until all three lie flat.
 */
import { drawEnvelope, foldOf, LIGHT, PEEK, type EnvelopeState } from "./envelope.ts";
import type { Page } from "./letter.ts";
import { palette, SHADOW } from "./palette.ts";
import type { Context2D } from "./scene.ts";

export interface FoldedState extends EnvelopeState {
  /** 0 folded, 1 flat. */
  spread: number;
}

/** A line across the sheet: where it is seen on the image, and how high it is above the table. */
interface Line {
  y: number;
  high: number;
}

/** From one height of the image to another. */
type Strip = readonly [top: number, bottom: number];

/** Folded, the upper part ends this far below the crease: nobody folds to the hair, and one sees that there are layers. */
const TUCK = 20;
/** How far the upper part leans back half way, in radians. */
const LEAN = 0.9;
/** Paper gives: it does not stand as high as a board would. That also keeps its shadow on the picture. */
const STIFF = 0.72;
/** Paper that lies on something is this high: from there its shadow falls as far as that of the sheet on the image. */
const LIES = 25;

/**
 * Where the sheet is folded, on the finished image. What hangs down just reaches the fold of the envelope when the sheet
 * is out, so it is clear of the pocket before it swings.
 */
export function creasesOf(page: Page): [upper: number, lower: number] {
  const middle = (foldOf(page) - page.paper.y + TUCK) / 3;
  const lower = foldOf(page) - middle;
  return [lower - middle, lower];
}

/** The sheet while it opens; seen from above, a part at an angle is shorter by the cosine. */
export function openingAt(page: Page, spread: number) {
  const [upper, lower] = creasesOf(page);
  const [middle, top] = [lower - upper, upper - page.paper.y];
  // The middle part makes half a turn over the lower crease.
  const turn = Math.PI * (1 - spread);
  const lean = LEAN * Math.sin(turn);
  const crease: Line = { y: lower - middle * Math.cos(turn), high: STIFF * middle * Math.sin(turn) };
  const edge: Line = { y: crease.y - top * Math.cos(lean), high: crease.high - STIFF * top * Math.sin(lean) };
  return { turn, lean, crease, edge };
}

/** Where the upper edge of the sheet is, as far as it is out of its envelope and open. */
export const edgeAt = (page: Page, { out, spread }: FoldedState): number =>
  openingAt(page, spread).edge.y + (1 - out) * (foldOf(page) + PEEK - creasesOf(page)[1]);

/** Where the shadow of a line falls: that far to the right, and at this height of the image. */
const fallen = ({ y, high }: Line) => ({ x: (high + LIES) * LIGHT.x, y: y + (high + LIES) * LIGHT.y });

/** Draws what is between two lines of the flat `sheet` between two others. */
function drawPart(ctx: Context2D, page: Page, sheet: HTMLCanvasElement, [from, to]: Strip, [top, bottom]: Strip): void {
  if (bottom <= top) return;
  const { x, w } = page.paper;
  // Not quite the same: a picture has whole pixels.
  const [across, down] = [sheet.width / page.width, sheet.height / page.height];
  ctx.drawImage(sheet, x * across, from * down, w * across, (to - from) * down, x, top, w, bottom - top);
}

/** Lays a share of a colour over the sheet. */
function tint(ctx: Context2D, page: Page, color: string, share: number, [top, bottom]: Strip): void {
  ctx.save();
  ctx.globalAlpha *= share;
  ctx.fillStyle = color;
  ctx.fillRect(page.paper.x, top, page.paper.w, bottom - top);
  ctx.restore();
}

/** What paper lacks to white. Added to the colours, it lights the paper and leaves the ink as dark as it is. */
const GLOW = "#090b0d";

function light(ctx: Context2D, page: Page, share: number, strip: Strip): void {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  tint(ctx, page, GLOW, share, strip);
  ctx.restore();
}

/** A crease is a line of shade; `share` of it can still be seen. */
export function drawCreases(ctx: Context2D, page: Page, share: number, lines: Strip = creasesOf(page)): void {
  for (const y of lines) tint(ctx, page, SHADOW, share, [y, y + 4]);
}

/** The part that stays in the pocket. It goes on a little further down than the picture shows. */
function drawLowest(ctx: Context2D, page: Page, sheet: HTMLCanvasElement, spread: number): void {
  const { x, w } = page.paper;
  const [, lower] = creasesOf(page);
  const end = page.height + 400;
  // Its shadow begins where that of the other parts ends: nothing gets darker by a second one.
  const shade = Math.max(lower, fallen(openingAt(page, spread).crease).y);
  ctx.fillStyle = SHADOW;
  ctx.fillRect(x + LIES * LIGHT.x, shade, w, end - shade);
  ctx.fillStyle = palette.paper;
  ctx.fillRect(x, lower, w, end - lower);
  drawPart(ctx, page, sheet, [lower, page.height], [lower, page.height]);
}

/** The two parts that open, with the shadow they throw on everything below them. */
function drawOpening(ctx: Context2D, page: Page, sheet: HTMLCanvasElement, spread: number, write: () => void): void {
  const { x, y: head, w } = page.paper;
  const [upper, lower] = creasesOf(page);
  const { turn, lean, crease, edge } = openingAt(page, spread);

  // At the lower crease the sheet touches the part below it.
  const lines = [edge, crease, { y: lower - LIES * LIGHT.y, high: 0 }].map(fallen);
  ctx.beginPath();
  for (const part of [lines.slice(0, 2), lines.slice(1)]) {
    // Both in the same direction: where they overlap, one would cut a hole into the other.
    const [above, below] = part.sort((one, other) => one.y - other.y) as [Fallen, Fallen];
    ctx.moveTo(x + above.x, above.y);
    ctx.lineTo(x + w + above.x, above.y);
    ctx.lineTo(x + w + below.x, below.y);
    ctx.lineTo(x + below.x, below.y);
    ctx.closePath();
  }
  ctx.fillStyle = SHADOW;
  ctx.fill();

  if (crease.y < lower) {
    drawPart(ctx, page, sheet, [upper, lower], [crease.y, lower]);
    // It faces down, away from the light, which reaches it only when it is almost flat.
    const lit = Math.max(0, Math.cos(turn) - LIGHT.y * Math.sin(turn));
    tint(ctx, page, SHADOW, 1 - lit, [crease.y, lower]);
    drawCreases(ctx, page, 1, [crease.y, lower]);
  } else {
    // The back of the middle part shows above the edge of the upper one. No line of what it covers may be left.
    ctx.fillStyle = palette.paper;
    ctx.fillRect(x, lower - 2, w, crease.y - lower + 2);
    if (edge.y > lower) tint(ctx, page, SHADOW, 1, [edge.y - 3, edge.y]);
  }
  drawPart(ctx, page, sheet, [head, upper], [edge.y, crease.y]);
  // The writing is as much shorter as the part it stands on.
  ctx.save();
  ctx.translate(0, edge.y);
  ctx.scale(1, (crease.y - edge.y) / (upper - head));
  ctx.translate(0, -head);
  write();
  ctx.restore();
  light(ctx, page, Math.sin(lean), [edge.y, crease.y]);
}

type Fallen = ReturnType<typeof fallen>;

/**
 * The envelope with the folded sheet in it, in the coordinates of the image. `sheet` is a picture of the flat one, and
 * `write` draws what is already written on its upper part, where that is on the flat one.
 */
export function drawFolded(
  ctx: Context2D,
  page: Page,
  state: FoldedState,
  sheet: HTMLCanvasElement,
  write: () => void,
): void {
  const { spread } = state;
  const drawOver = () => drawOpening(ctx, page, sheet, spread, write);
  const isLoose = spread > 0;
  const drawInPocket = () => {
    drawLowest(ctx, page, sheet, spread);
    if (!isLoose) drawOver();
  };
  drawEnvelope(ctx, page, state, drawInPocket, { top: creasesOf(page)[1], drawOver: isLoose ? drawOver : undefined });
}
