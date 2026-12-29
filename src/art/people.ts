/** Small people for the drawings: a few strokes in one tone, standing on their feet. */
import { disc, fill, line, n } from "./draw.ts";
import type { Shape } from "./scene.ts";

/** Thickness, then x y x y …; the figure is 10 tall, its feet are at 0 0 and it faces right. */
type Limb = readonly [width: number, ...points: number[]];

const LEGS: readonly Limb[] = [
  [1.25, -0.55, -4.6, -0.75, -0.6],
  [1.25, 0.55, -4.6, 0.75, -0.6],
];

const POSES = {
  stand: [...LEGS, [0.9, -1.25, -6.9, -1.7, -4.4], [0.9, 1.25, -6.9, 1.7, -4.4]],
  wave: [...LEGS, [0.9, -1.25, -6.9, -1.7, -4.4], [0.9, 1.2, -6.9, 2.6, -7.9, 2.7, -9.9]],
  walk: [
    [1.25, 0, -4.6, -0.7, -2.7, -1.7, -0.7],
    [1.25, 0, -4.6, 1, -2.6, 1.2, -0.6],
    [0.9, 0.6, -6.9, 1.9, -5],
    [0.9, -0.6, -6.9, -1.8, -4.9],
  ],
  sing: [...LEGS, [0.9, -1.2, -6.9, -1.7, -4.6], [0.9, 1.2, -6.9, 2.4, -6, 2.3, -7.6]],
  play: [...LEGS, [0.9, -1.2, -6.9, -2.1, -5.5, -0.6, -5.1], [0.9, 1.2, -6.9, 2.4, -6.1, 3.2, -6.8]],
  cheer: [...LEGS, [0.9, -1.2, -6.9, -2.4, -8.3, -2.2, -10.4], [0.9, 1.2, -6.9, 2.4, -8.3, 2.2, -10.4]],
} as const satisfies Record<string, readonly Limb[]>;

export function person(x: number, y: number, size: number, tone: string, pose: keyof typeof POSES = "stand", facing: 1 | -1 = 1): Shape[] {
  const unit = size / 10;
  const at = (px: number, py: number) => `${n(x + px * unit * facing)} ${n(y + py * unit)}`;
  const strokes = new Map<number, string>();
  for (const [width, ...points] of POSES[pose]) {
    let d = `M${at(points[0]!, points[1]!)}`;
    for (let i = 2; i < points.length; i += 2) d += `L${at(points[i]!, points[i + 1]!)}`;
    strokes.set(width, (strokes.get(width) ?? "") + d);
  }
  return [
    ...[...strokes].map(([width, d]) => line(tone, width * unit, d)),
    fill(
      tone,
      `M${at(-1.6, -6.6)}Q${at(-1.6, -7.6)} ${at(-0.6, -7.6)}L${at(0.6, -7.6)}Q${at(1.6, -7.6)} ${at(1.6, -6.6)}L${at(1.15, -4.1)}L${at(-1.15, -4.1)}Z`,
      disc(x, y - 8.9 * unit, 1.15 * unit),
    ),
  ];
}
