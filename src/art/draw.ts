/** Small helpers to write path data that stays readable. Everything is in the units of the scene. */
import type { PathShape, Shape, TurnShape } from "./scene.ts";

/** Two decimals are plenty: a unit is a few pixels. */
export const n = (value: number): string => String(Math.round(value * 100) / 100);

export const fill = (color: string, ...d: string[]): PathShape => ({ kind: "path", d: d.join(""), fill: color });

export const line = (color: string, width: number, ...d: string[]): PathShape => ({
  kind: "path",
  d: d.join(""),
  stroke: color,
  width,
});

export const turned = (by: number, x: number, y: number, ...shapes: Shape[]): TurnShape => ({
  kind: "turn",
  by,
  x,
  y,
  shapes,
});

export function oval(x: number, y: number, rx: number, ry: number, angle = 0): string {
  const turnBy = (angle * Math.PI) / 180;
  const dx = rx * Math.cos(turnBy);
  const dy = rx * Math.sin(turnBy);
  const arc = `A${n(rx)} ${n(ry)} ${n(angle)} 1 1 `;
  return `M${n(x - dx)} ${n(y - dy)}${arc}${n(x + dx)} ${n(y + dy)}${arc}${n(x - dx)} ${n(y - dy)}Z`;
}

export const disc = (x: number, y: number, r: number): string => oval(x, y, r, r);

export function box(x: number, y: number, w: number, h: number, r = 0): string {
  if (r === 0) return `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;
  const arc = (dx: number, dy: number) => `a${n(r)} ${n(r)} 0 0 1 ${n(dx)} ${n(dy)}`;
  return (
    `M${n(x + r)} ${n(y)}h${n(w - 2 * r)}${arc(r, r)}v${n(h - 2 * r)}${arc(-r, r)}` +
    `h${n(2 * r - w)}${arc(-r, -r)}v${n(2 * r - h)}${arc(r, -r)}Z`
  );
}

/** A closed shape with straight edges, from x y x y … */
export function poly(...points: number[]): string {
  let d = "";
  for (let i = 0; i + 1 < points.length; i += 2) d += `${i === 0 ? "M" : "L"}${n(points[i]!)} ${n(points[i + 1]!)}`;
  return `${d}Z`;
}
