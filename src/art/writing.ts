/** Lines of handwriting that can be shown while they are being written. */
import { fonts } from "./fonts.ts";
import { PEN_EM, penLetters } from "./pen.ts";
import type { Context2D } from "./scene.ts";
import { measureWith, write, type Line } from "./typeset.ts";

export interface Writing {
  /** Draws what stands on the paper after this share of the writing time, 0 to 1. */
  draw(ctx: Context2D, done: number): void;
}

/** When the pen reaches a point, 0 to 1; the point is given from the start of the line on the baseline, y down. */
type Clock = (x: number, y: number) => number;

interface Timing {
  clock: Clock;
  /** How long the ink of one point takes to appear. */
  soft: number;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Points along a smooth curve through x y x y …, about `step` apart. */
function curveThrough(points: readonly number[], step: number): [x: number, y: number][] {
  const count = points.length / 2;
  const at = (i: number): [number, number] => {
    const k = 2 * Math.min(count - 1, Math.max(0, i));
    return [points[k]!, points[k + 1]!];
  };
  const curve: [number, number][] = [];
  for (let i = 0; i + 1 < count; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const parts = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < parts; k++) {
      const t = k / parts;
      const mix = (axis: 0 | 1) =>
        b[axis] +
        0.5 * t * (c[axis] - a[axis] + t * (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis] + t * (3 * (b[axis] - c[axis]) + d[axis] - a[axis])));
      curve.push([mix(0), mix(1)]);
    }
  }
  curve.push(at(count - 1));
  return curve;
}

/** Between two strokes the pen moves through the air, faster than on paper. */
const AIR = 0.4;

/** Half the width of the nib, in ems. */
const NIB = 0.027;
/** How far apart, in ems, two passes over the same line may be to count as one. */
const SAME_LINE = 0.016;

/**
 * Follows the nib through a line. A hand slows down in narrow curves, by the cube root of the radius, and where it
 * sets the pen on the paper. Null when a letter is not known.
 */
function nibTiming(text: string, size: number): Timing | null {
  const step = 9;
  const nib: { x: number; y: number; at: number }[] = [];
  let origin = 0;
  let clock = 0;
  let last: [number, number] | undefined;
  for (const char of text) {
    const letter = penLetters[char];
    if (!letter) return null;
    for (const stroke of letter.strokes) {
      const curve = curveThrough(stroke, step);
      const [startX, startY] = curve[0]!;
      if (last) clock += AIR * Math.hypot(origin + startX - last[0], startY - last[1]) + 30;
      let written = 0;
      curve.forEach(([x, y], i) => {
        const [fromX, fromY] = curve[Math.max(0, i - 3)]!;
        const [toX, toY] = curve[Math.min(curve.length - 1, i + 3)]!;
        const before = Math.atan2(y - fromY, x - fromX);
        const after = Math.atan2(toY - y, toX - x);
        const turn = i < 3 || i > curve.length - 4 ? 0 : Math.abs(Math.atan2(Math.sin(after - before), Math.cos(after - before)));
        const [previousX, previousY] = curve[Math.max(0, i - 1)]!;
        const length = Math.hypot(x - previousX, y - previousY);
        written += length;
        const speed = Math.cbrt(0.01 / (turn / (3 * step) + 0.003)) * (0.5 + 0.5 * Math.min(1, written / 110));
        clock += length / speed;
        nib.push({ x: ((origin + x) * size) / PEN_EM, y: (-y * size) / PEN_EM, at: clock });
      });
      const [endX, endY] = curve.at(-1)!;
      last = [origin + endX, endY];
    }
    origin += letter.advance;
  }

  // Ink is never wider than this, so the nearest point of the path is in the same column or in the next.
  const reach = size / 8;
  const columns = new Map<number, typeof nib>();
  for (const point of nib) {
    const column = Math.floor(point.x / reach);
    for (const near of [column - 1, column, column + 1]) {
      const points = columns.get(near);
      if (points) points.push(point);
      else columns.set(near, [point]);
    }
  }
  return {
    soft: 70 / clock,
    clock(x, y) {
      const points = columns.get(Math.floor(x / reach)) ?? [];
      let nearest = Infinity;
      for (const point of points) nearest = Math.min(nearest, (point.x - x) ** 2 + (point.y - y) ** 2);
      const away = Math.sqrt(nearest);
      const near = (point: { x: number; y: number }) => (point.x - x) ** 2 + (point.y - y) ** 2 <= (away + SAME_LINE * size) ** 2;
      // Where the pen goes back over a line, the ink is there from the first time. The ink in the corner between two
      // strokes is wider than the nib and only comes with the second one.
      const pass = away < NIB * size ? points.find(near) : points.findLast(near);
      return (pass?.at ?? clock) / clock;
    },
  };
}

const PUNCTUATION = /[\p{P}\s]/u;

/** Characters one after the other, each from its upper left to its lower right, as Chinese characters are written. */
function sweepTiming(text: string, size: number, widthOf: (text: string) => number): Timing {
  const chars = [...text];
  const edges = chars.map((_, i) => widthOf(chars.slice(0, i + 1).join("")));
  const starts: number[] = [];
  let total = 0;
  for (const char of chars) {
    starts.push(total);
    total += PUNCTUATION.test(char) ? 0.35 : 1;
  }
  return {
    soft: 0.4 / total,
    clock(x, y) {
      const inside = edges.findIndex((edge) => x < edge);
      const i = inside < 0 ? chars.length - 1 : inside;
      const left = i === 0 ? 0 : edges[i - 1]!;
      const across = clamp((x - left) / (edges[i]! - left || 1));
      const down = clamp((y + size * 0.88) / size);
      return (starts[i]! + ((starts[i + 1] ?? total) - starts[i]!) * (0.7 * across + 0.3 * down)) / total;
    },
  };
}

/** `scale` is the size of the canvas it is drawn on, as a share of the full image. */
export function createWriting(line: Line, scale = 1): Writing {
  const { text, font, size, align = "left", maxWidth = Infinity } = line;
  const canvas = document.createElement("canvas");
  const ink = canvas.getContext("2d", { willReadFrequently: true });
  if (!ink) return { draw: (ctx, done) => done > 0 && write(ctx, line) };

  const measure = measureWith(ink);
  const natural = measure(text, font, size);
  const squeeze = Math.min(1, maxWidth / natural);
  const width = natural * squeeze;
  const start = line.x - (align === "right" ? width : align === "center" ? width / 2 : 0);
  // The path of the nib belongs to one font. If another one stands in for it, the line has another length.
  const advance = [...text].reduce((sum, char) => sum + (penLetters[char]?.advance ?? 0), 0);
  const fits = font === fonts.latinHand && Math.abs((advance * size) / PEN_EM - natural) < size * 0.02;
  const { clock, soft } =
    (fits && nibTiming(text, size)) || sweepTiming(text, size, (part) => measure(part, font, size) * squeeze);

  // Some room for strokes that reach out of the line.
  const left = Math.floor(start - size * 0.2);
  const top = Math.floor(line.y - size);
  canvas.width = Math.ceil((width + size * 0.8) * scale);
  canvas.height = Math.ceil(size * 1.5 * scale);
  ink.scale(scale, scale);
  write(ink, { ...line, x: line.x - left, y: line.y - top });

  const image = ink.getImageData(0, 0, canvas.width, canvas.height);
  const points: { alpha: number; full: number; at: number }[] = [];
  for (let alpha = 3; alpha < image.data.length; alpha += 4) {
    const full = image.data[alpha]!;
    if (full === 0) continue;
    const pixel = (alpha - 3) / 4;
    const x = ((pixel % canvas.width) + 0.5) / scale + left - start;
    const y = (Math.floor(pixel / canvas.width) + 0.5) / scale + top - line.y;
    points.push({ alpha, full, at: clock(x, y) });
  }

  return {
    draw(ctx, done) {
      if (done <= 0) return;
      if (done >= 1) return write(ctx, line);
      const now = done * (1 + soft);
      for (const { alpha, full, at } of points) image.data[alpha] = full * clamp((now - at) / soft);
      ink.putImageData(image, 0, 0);
      ctx.drawImage(canvas, left, top, canvas.width / scale, canvas.height / scale);
    },
  };
}
