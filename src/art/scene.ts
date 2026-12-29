/** Pictures as data, in their own units. SceneSvg draws them on the page, drawScene on a canvas. */

export interface PathShape {
  kind: "path";
  d: string;
  fill?: string;
  stroke?: string;
  width?: number;
  /** Line ends; round unless said otherwise. */
  cap?: "round" | "butt";
  dash?: readonly number[];
  opacity?: number;
}

export interface TextShape {
  kind: "text";
  text: string;
  /** Start, middle or end of the baseline, depending on `align`. */
  x: number;
  y: number;
  size: number;
  /** A CSS font-family list. */
  family: string;
  weight: number;
  fill: string;
  align?: "start" | "middle" | "end";
}

/** Shapes turned (degrees, clockwise) around a point. */
export interface TurnShape {
  kind: "turn";
  by: number;
  x: number;
  y: number;
  shapes: readonly Shape[];
}

/** A window onto a square drawing: it covers the rectangle, centred, and what sticks out is cut off. */
export interface WindowShape {
  kind: "window";
  x: number;
  y: number;
  w: number;
  h: number;
  /** Side of the square drawing in its own units. */
  side: number;
  shapes: readonly Shape[];
}

export type Shape = PathShape | TextShape | TurnShape | WindowShape;

export interface Scene {
  width: number;
  height: number;
  shapes: readonly Shape[];
}

export interface Placement {
  /** Top left corner of the scene before it is turned around its centre. */
  x: number;
  y: number;
  scale: number;
  /** Degrees, clockwise. */
  angle?: number;
}

export type Context2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/**
 * The language of all lettering: none. A canvas would take it from the element it is in, and some fonts set digits
 * narrower in Chinese, but the picture must not depend on where its canvas is.
 */
export const LANGUAGE = "";

// Shapes are shared constants, so parsing each path once is enough for the life of the page.
const parsed = new WeakMap<PathShape, Path2D>();

function pathOf(shape: PathShape): Path2D {
  let path = parsed.get(shape);
  if (!path) {
    path = new Path2D(shape.d);
    parsed.set(shape, path);
  }
  return path;
}

function turn(ctx: Context2D, degrees: number, x: number, y: number): void {
  ctx.translate(x, y);
  ctx.rotate((degrees * Math.PI) / 180);
  ctx.translate(-x, -y);
}

export function drawShapes(ctx: Context2D, shapes: readonly Shape[]): void {
  for (const shape of shapes) {
    ctx.save();
    switch (shape.kind) {
      case "path": {
        const path = pathOf(shape);
        ctx.globalAlpha *= shape.opacity ?? 1;
        if (shape.fill) {
          ctx.fillStyle = shape.fill;
          ctx.fill(path);
        }
        if (shape.stroke) {
          ctx.strokeStyle = shape.stroke;
          ctx.lineWidth = shape.width ?? 1;
          ctx.lineCap = shape.cap ?? "round";
          ctx.lineJoin = "round";
          if (shape.dash) ctx.setLineDash([...shape.dash]);
          ctx.stroke(path);
        }
        break;
      }
      case "text":
        ctx.lang = LANGUAGE;
        ctx.font = `${shape.weight} ${shape.size}px ${shape.family}`;
        ctx.textAlign = shape.align === "middle" ? "center" : (shape.align ?? "start");
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = shape.fill;
        ctx.fillText(shape.text, shape.x, shape.y);
        break;
      case "turn":
        turn(ctx, shape.by, shape.x, shape.y);
        drawShapes(ctx, shape.shapes);
        break;
      case "window": {
        ctx.beginPath();
        ctx.rect(shape.x, shape.y, shape.w, shape.h);
        ctx.clip();
        const scale = Math.max(shape.w, shape.h) / shape.side;
        ctx.translate(shape.x + (shape.w - shape.side * scale) / 2, shape.y + (shape.h - shape.side * scale) / 2);
        ctx.scale(scale, scale);
        drawShapes(ctx, shape.shapes);
        break;
      }
    }
    ctx.restore();
  }
}

export function drawScene(ctx: Context2D, scene: Scene, { x, y, scale, angle = 0 }: Placement): void {
  ctx.save();
  turn(ctx, angle, x + (scene.width * scale) / 2, y + (scene.height * scale) / 2);
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  drawShapes(ctx, scene.shapes);
  ctx.restore();
}
