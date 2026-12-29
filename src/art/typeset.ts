/** Setting lines of Chinese and mixed text on a canvas. */
import { pieces } from "../lib/phrases.ts";
import { cssFont, type Font } from "./fonts.ts";
import { palette } from "./palette.ts";
import { LANGUAGE, type Context2D } from "./scene.ts";

/** Width of a text in a font at a size. */
export type Measure = (text: string, font: Font, size: number) => number;

export const measureWith =
  (ctx: Context2D): Measure =>
  (text, font, size) => {
    ctx.lang = LANGUAGE;
    ctx.font = cssFont(font, size);
    return ctx.measureText(text).width;
  };

export interface Line {
  text: string;
  font: Font;
  size: number;
  x: number;
  y: number;
  align?: "left" | "center" | "right";
  color?: string;
  /** Squeezes the line to this width if it is longer. */
  maxWidth?: number;
}

export function write(ctx: Context2D, { text, font, size, x, y, align = "left", color = palette.ink, maxWidth }: Line): void {
  ctx.lang = LANGUAGE;
  ctx.font = cssFont(font, size);
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = color;
  ctx.fillText(text, x, y, maxWidth);
}

/** Breaks a text into lines no wider than `width`; a single piece that is longer stays whole. */
export function wrap(text: string, width: number, widthOf: (text: string) => number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const piece of pieces(text)) {
    if (line !== "" && widthOf((line + piece).trimEnd()) > width) {
      lines.push(line.trimEnd());
      line = piece.trimStart();
    } else {
      line += piece;
    }
  }
  if (line.trim() !== "") lines.push(line.trimEnd());
  return lines;
}

/** The start of a text that fits, with an ellipsis when something had to go. */
export function shorten(text: string, width: number, widthOf: (text: string) => number): string {
  if (widthOf(text) <= width) return text;
  const chars = [...text];
  while (chars.length > 1 && widthOf(`${chars.join("").trimEnd()}…`) > width) chars.pop();
  return `${chars.join("").trimEnd()}…`;
}
