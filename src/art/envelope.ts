/**
 * The envelope the letter comes in. It is drawn around the finished image, whose lower edge is the pocket of this
 * envelope: with the flap open and the sheet all the way out nothing changes there.
 */
import { polygon, type Page } from "./letter.ts";
import { palette, SHADOW } from "./palette.ts";
import type { Context2D } from "./scene.ts";

export interface EnvelopeState {
  /** 0 closed, 1 open: the flap turns over the fold and then lies flat behind the sheet. */
  flap: number;
  /** 0 the sheet is in the envelope, 1 it lies where it is on the finished image. */
  out: number;
}

/** The envelope reaches over both sides of the image by this much. */
const OVER = 30;
export const HEIGHT = 780;
/** From the fold to the tip. */
export const FLAP = 484;
/** The dark lining begins this far from the sides, so that the sheet covers it when it is out. */
const LINING = 98;
/** Along the two sides of the flap it shows as a narrow edge, so that the envelope can be made out from afar. */
const EDGE = 12;
/** How much of the sheet can be seen in the open envelope, below the fold. */
export const PEEK = 46;

/** How far a shadow falls for every pixel of height, to the lower right like all of them. */
export const LIGHT = { x: 0.24, y: 0.32 };

/** The edge the flap turns over. */
export const foldOf = ({ pocket: [side] }: Page): number => side - 22;

/**
 * A flap in its own plane, y down from the fold. The lines of a smaller one run beside those of the full size, and so do
 * those of the edge that reaches out `below` it.
 */
function flapShape(ctx: Context2D, { width }: Page, inset: number, below: number): void {
  const [left, right, middle] = [inset - OVER, width + OVER - inset, width / 2];
  const tip = (FLAP * (middle - left)) / (middle + OVER) + below;
  const shoulder = inset > 0 ? 0 : 16 + below;
  // What reaches out below keeps clear of the fold.
  const top = below > 0 ? 4 : 0;
  // The tip is cut round.
  const round = 48 / (middle - left);
  const slope = tip - shoulder;
  ctx.beginPath();
  ctx.moveTo(left, top);
  ctx.lineTo(left, shoulder);
  ctx.lineTo(middle - (middle - left) * round, tip - slope * round);
  ctx.quadraticCurveTo(middle, tip, middle + (right - middle) * round, tip - slope * round);
  ctx.lineTo(right, shoulder);
  ctx.lineTo(right, top);
  ctx.closePath();
}

/** `turn` is the angle of the flap in radians: 0 lies on the envelope, half a turn lies open above it. */
function drawFlap(ctx: Context2D, page: Page, turn: number, edge: number): void {
  const [flat, high] = [Math.cos(turn), Math.sin(turn)];
  const fill = (color: string, inset: number, x: number, y: number, below = 0) => {
    ctx.save();
    ctx.translate(0, foldOf(page));
    ctx.transform(1, 0, x, y, 0, 0);
    flapShape(ctx, page, inset, below);
    ctx.restore();
    ctx.fillStyle = color;
    ctx.fill();
  };
  if (flat >= 0) {
    // Even a closed flap stands off a little.
    const height = Math.max(high, 0.09);
    fill(SHADOW, 0, height * LIGHT.x, flat + height * LIGHT.y);
    fill(palette.ink, 0, 0, flat, edge);
    fill(palette.salmonDeep, 0, 0, flat);
    return;
  }
  if (edge > 0) fill(palette.ink, 0, 0, flat, edge);
  fill(palette.salmon, 0, 0, flat);
  fill(palette.ink, LINING, 0, flat);
  // The inside turns to the light only when the flap comes down.
  if (high < 0.01) return;
  ctx.save();
  ctx.globalAlpha *= high;
  fill(SHADOW, 0, 0, flat);
  ctx.restore();
}

/** What lies behind the sheet. */
function drawBack(ctx: Context2D, page: Page, turn: number, edge: number): void {
  const { width } = page;
  const fold = foldOf(page);
  const [left, right, bottom] = [-OVER, width + OVER, fold + HEIGHT];
  polygon(ctx, SHADOW, left + 16, fold + 22, right + 16, fold + 22, right + 16, bottom + 22, left + 16, bottom + 22);
  // On the side of the light there is no shadow, only the edge of the paper.
  polygon(ctx, SHADOW, left - 3, fold + 14, left, fold + 14, left, bottom, left - 3, bottom);
  polygon(ctx, palette.salmon, left, fold, right, fold, right, bottom, left, bottom);
  const open = Math.cos(turn) < 0;
  if (open) drawFlap(ctx, page, turn, edge);
  // The lining goes on behind the pocket, a little under that of the flap: no line may show between the two. While the flap
  // is closed its edge keeps clear of the fold.
  const [from, to, top] = [LINING - OVER, width + OVER - LINING, fold + (open ? -3 : 3)];
  polygon(ctx, palette.ink, from, top, to, top, to, fold + 240, from, fold + 240);
}

/** What lies in front of it: two sides and the bottom, folded inwards. */
function drawFront(ctx: Context2D, page: Page, turn: number): void {
  const { width, height, pocket: [side, middle] } = page;
  const bottom = foldOf(page) + HEIGHT;
  const corner = side - (OVER * (middle - side)) / (width / 2);
  polygon(ctx, SHADOW, -OVER, corner - 12, width / 2, middle - 12, width + OVER, corner - 12, width + OVER, corner, width / 2, middle, -OVER, corner);
  polygon(ctx, palette.salmonDeep, -OVER, corner, width / 2, middle, width + OVER, corner, width + OVER, bottom, -OVER, bottom);
  const tip = middle - (middle - side) * 0.42;
  const low = height + 10 - ((height - 4 - tip) * (40 - OVER)) / (width / 2 - 20);
  ctx.beginPath();
  ctx.moveTo(-OVER, low);
  ctx.lineTo(width / 2 - 60, tip + 14);
  ctx.quadraticCurveTo(width / 2, tip, width / 2 + 60, tip + 14);
  ctx.lineTo(width + OVER, low);
  ctx.lineTo(width + OVER, bottom);
  ctx.lineTo(-OVER, bottom);
  ctx.closePath();
  ctx.fillStyle = palette.salmon;
  ctx.fill();
  if (Math.cos(turn) >= 0) drawFlap(ctx, page, turn, EDGE);
}

/** What is different about a sheet that is folded. */
interface Folded {
  /** Its upper edge on the finished image. */
  top: number;
  /** Draws what hangs over the pocket. */
  drawOver?: () => void;
}

/**
 * The envelope with the sheet in it, in the coordinates of the image. `drawSheet` draws the sheet where it lies on the
 * finished image; it is moved and hidden by the pocket as `out` says.
 */
export function drawEnvelope(
  ctx: Context2D,
  page: Page,
  { flap, out }: EnvelopeState,
  drawSheet: () => void,
  { top, drawOver }: Folded = { top: page.paper.y },
): void {
  const turn = Math.PI * flap;
  // From where the sheet is when it is in the envelope to its place on the image.
  const down = (1 - out) * (foldOf(page) + PEEK - top);
  // The finished picture has no such edge beside the sheet: it goes while the sheet comes out.
  drawBack(ctx, page, turn, EDGE * (1 - out));
  ctx.save();
  ctx.beginPath();
  ctx.rect(-page.width, -2 * page.height, 3 * page.width, 2 * page.height + foldOf(page) + HEIGHT - 20);
  ctx.clip();
  ctx.translate(0, down);
  drawSheet();
  ctx.restore();
  drawFront(ctx, page, turn);
  if (!drawOver) return;
  ctx.save();
  ctx.translate(0, down);
  drawOver();
  ctx.restore();
}

/** Lays the envelope with its fold at this height of the image, turned by `tilt` degrees, as a share of its size. */
export function layEnvelope(ctx: Context2D, page: Page, fold: number, tilt: number, size = 1): void {
  const [x, y] = [page.width / 2, foldOf(page) + HEIGHT / 2];
  ctx.translate(x, fold + (size * HEIGHT) / 2);
  ctx.rotate((tilt * Math.PI) / 180);
  ctx.scale(size, size);
  ctx.translate(-x, -y);
}

/**
 * Moves the envelope away from its place at the lower edge: at 1 it lies in the middle of the image, turned by `tilt`
 * degrees, with room for the open flap.
 */
export function moveEnvelope(ctx: Context2D, page: Page, away: number, tilt = 0): void {
  const fold = foldOf(page);
  const middle = Math.max((page.height - HEIGHT) / 2, FLAP + 30);
  layEnvelope(ctx, page, fold + away * (middle - fold), tilt);
}
