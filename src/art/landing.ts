/** One stamp in the hand: held over the paper, brought to its place and laid down. */
import type { PlacedStamp } from "./layout.ts";
import { drawScene, drawShapes, type Context2D, type Scene } from "./scene.ts";
import { STAMP } from "./stamp.ts";

export interface StampPose {
  /** Centre of the stamp, in pixels of the image. */
  x: number;
  y: number;
  /** Width when it lies on the paper. */
  w: number;
  /** Degrees, clockwise. */
  angle: number;
  /** 0 lies on the paper, 1 is held over it: a little nearer, its shadow further away. */
  lift: number;
}

/** What is held higher is nearer. */
const NEARER = 0.055;
/** Where the shadow of a lifted stamp falls; a large stamp is not held as much higher as it is larger. */
const shadowFalls = ({ w, lift }: StampPose) => ({ x: lift * 1.05 * Math.sqrt(w), y: lift * 1.4 * Math.sqrt(w) });

export const restingPose = ({ x, y, w, h, angle }: PlacedStamp): StampPose => ({ x: x + w / 2, y: y + h / 2, w, angle, lift: 0 });

const mix = (from: number, to: number, share: number) => from + (to - from) * share;

/** On the way between two places, for stamps that make room: at 0 as `from`, at 1 as `to`. */
export const between = (from: StampPose, to: StampPose, done: number): StampPose => ({
  x: mix(from.x, to.x, done),
  y: mix(from.y, to.y, done),
  w: mix(from.w, to.w, done),
  angle: mix(from.angle, to.angle, done),
  lift: mix(from.lift, to.lift, done),
});

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * On the way from the hand to a place: at 0 as it is held in `from`, at 1 laid down in `to`. It glides in a flat arc
 * and slows down over its place, still turning; then it is put on the paper.
 */
export function landing(from: StampPose, to: StampPose, done: number): StampPose {
  const glide = 1 - (1 - clamp(done / 0.82)) ** 3;
  const drop = clamp((done - 0.62) / 0.38) ** 2;
  const bend = Math.sin(Math.PI * glide) * 0.05;
  const { x, y, w } = between(from, to, glide);
  return {
    x: x + (to.y - from.y) * bend,
    y: y - (to.x - from.x) * bend,
    w,
    angle: mix(from.angle, to.angle, clamp(done) ** 1.4),
    lift: mix(from.lift, to.lift, drop),
  };
}

/** A stamp as a picture without its shadow, sharp up to the given width; for many of them on the move. */
export interface StampPicture {
  shadow: Scene["shapes"];
  picture: HTMLCanvasElement;
}

/** The first shape of a stamp is its shadow, which falls further away while the stamp is lifted. */
export function pictureOfStamp({ shapes: [shadow, ...shapes] }: Scene, width: number): StampPicture {
  const picture = document.createElement("canvas");
  const scale = width / STAMP.width;
  picture.width = Math.ceil(STAMP.width * scale) + 2;
  picture.height = Math.ceil(STAMP.height * scale) + 2;
  const ctx = picture.getContext("2d");
  if (ctx) {
    ctx.translate(1, 1);
    ctx.scale((picture.width - 2) / STAMP.width, (picture.height - 2) / STAMP.height);
    drawShapes(ctx, shapes);
  }
  return { shadow: shadow ? [shadow] : [], picture };
}

export function drawStamp(ctx: Context2D, { shadow, picture }: StampPicture, pose: StampPose): void {
  const { x, y, w, angle, lift } = pose;
  const scale = (w / STAMP.width) * (1 + NEARER * lift);
  const place = (dx: number, dy: number) => {
    ctx.translate(x + dx, y + dy);
    ctx.rotate((angle * Math.PI) / 180);
    ctx.scale(scale, scale);
    ctx.translate(-STAMP.width / 2, -STAMP.height / 2);
  };
  const falls = shadowFalls(pose);
  ctx.save();
  place(falls.x, falls.y);
  drawShapes(ctx, shadow);
  ctx.restore();
  ctx.save();
  place(0, 0);
  const [edgeX, edgeY] = [STAMP.width / (picture.width - 2), STAMP.height / (picture.height - 2)];
  ctx.drawImage(picture, -edgeX, -edgeY, picture.width * edgeX, picture.height * edgeY);
  ctx.restore();
}

/** A stamp in its place on the paper, shadow and all, drawn once and from then on only copied to `left` and `top`. */
export interface LaidStamp {
  picture: HTMLCanvasElement;
  left: number;
  top: number;
}

export function layDown(scene: Scene, { x, y, w, h, angle }: PlacedStamp): LaidStamp {
  const [cos, sin] = [Math.cos((angle * Math.PI) / 180), Math.abs(Math.sin((angle * Math.PI) / 180))];
  const scale = w / STAMP.width;
  // The shadow reaches a little further than the stamp.
  const [halfX, halfY] = [(w * cos + h * sin) / 2 + 3 * scale, (w * sin + h * cos) / 2 + 3 * scale];
  // Whole pixels, so that nothing is resampled when it is copied.
  const [left, top] = [Math.floor(x + w / 2 - halfX), Math.floor(y + h / 2 - halfY)];
  const picture = document.createElement("canvas");
  picture.width = Math.ceil(2 * halfX) + 1;
  picture.height = Math.ceil(2 * halfY) + 1;
  const ctx = picture.getContext("2d");
  if (ctx) drawScene(ctx, scene, { x: x - left, y: y - top, scale, angle });
  return { picture, left, top };
}

/** Browsers put off drawing on a canvas until its picture is used. This has it done now, so that no movement stumbles. */
export function finishDrawing(canvases: readonly HTMLCanvasElement[]): void {
  const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d");
  if (!ctx) return;
  for (const canvas of canvases) ctx.drawImage(canvas, 0, 0, 1, 1);
  ctx.getImageData(0, 0, 1, 1);
}
