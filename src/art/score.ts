/** When and in which order stamps are put on a letter. All of them within the same time, however many there are. */
import type { PlacedStamp } from "./layout.ts";

/** Seconds; 100 to the minute. */
export const BEAT = 0.6;
/** Stop motion: ten poses a second, six to the beat. At 30 frames a second each stands for three frames. */
export const POSE = BEAT / 6;

/** The first stamp touches the paper on this beat, and the last one no later than on that. */
const FIRST = 6;
const LAST = 10;
export const STAMPED_BY = LAST * BEAT;

/** The rhythm for up to 13 landings, as poses from one to the next: first slowly, then faster. */
const SCORES = ["", "9", "99", "666", "6666", "66633", "663333", "6333333", "63333222", "633222222", "6332222211", "63322221111", "633222111111"];
/** More stamps than that come in chords that grow, after the first few. */
const FLURRY = "6322221111111";
const SOLO = 3;

/** Seconds at which each of `count` stamps touches the paper; the stamps of a chord land together. */
export function landingTimes(count: number): number[] {
  if (count === 0) return [];
  const gaps = [...(SCORES[count - 1] ?? FLURRY)].map(Number);
  // A single stamp may take a beat longer.
  let pose = (FIRST + (count === 1 ? 1 : 0)) * 6;
  const slots = [pose, ...gaps.map((gap) => (pose += gap))];
  const chords = slots.length - SOLO;
  const extra = Math.max(0, count - slots.length);
  const upTo = (chord: number) => Math.round((extra * chord * (chord + 1)) / (chords * (chords + 1)));
  return slots.flatMap((slot, i) => {
    const size = i < SOLO ? 1 : 1 + upTo(i - SOLO + 1) - upTo(i - SOLO);
    return Array.from({ length: size }, () => slot * POSE);
  });
}

/**
 * Whether one stamp lies on another by more than `rim` pixels: it does not if a line along an edge of either of them
 * parts the two.
 */
export function overlap(a: PlacedStamp, b: PlacedStamp, rim = 0): boolean {
  const [dx, dy] = [b.x + b.w / 2 - a.x - a.w / 2, b.y + b.h / 2 - a.y - a.h / 2];
  return [a.angle, a.angle + 90, b.angle, b.angle + 90].every((degrees) => {
    const across = (angle: number) => Math.abs(Math.cos(((angle - degrees) * Math.PI) / 180));
    const half = ({ w, h, angle }: PlacedStamp) => (w * across(angle) + h * across(angle + 90)) / 2;
    const line = (degrees * Math.PI) / 180;
    return Math.abs(dx * Math.cos(line) + dy * Math.sin(line)) < half(a) + half(b) - rim;
  });
}

/** Whether a stamp hides more of the one below than the white border around its picture. */
export const covers = (above: PlacedStamp, below: PlacedStamp): boolean => overlap(above, below, below.w * 0.08);

/**
 * The order in which stamps are put on; `stamps` have the topmost last. A few come as they stand on the letter. In a pile
 * the next one is always as far as possible from those that lie there already, so that the letter fills up everywhere at
 * once, but every stamp waits for the ones it covers.
 */
export function landingOrder(stamps: readonly PlacedStamp[]): PlacedStamp[] {
  if (stamps.length <= SCORES.length) return [...stamps];
  const centres = stamps.map(({ x, y, w, h }) => ({ x: x + w / 2, y: y + h / 2 }));
  const under = stamps.map((stamp, i) => stamps.slice(0, i).flatMap((below, k) => (covers(stamp, below) ? [k] : [])));
  const [left, right] = [Math.min(...centres.map(({ x }) => x)), Math.max(...centres.map(({ x }) => x))];
  const [top, bottom] = [Math.min(...centres.map(({ y }) => y)), Math.max(...centres.map(({ y }) => y))];
  // The first one goes to the middle, a little higher than half way.
  const first = { x: (left + right) / 2, y: top + (bottom - top) * 0.3 };
  let room = centres.map(({ x, y }) => -Math.hypot(x - first.x, y - first.y));

  const landed = new Set<number>();
  while (landed.size < stamps.length) {
    const free = [...stamps.keys()].filter((i) => !landed.has(i) && under[i]!.every((k) => landed.has(k)));
    const next = free.reduce((best, i) => (room[i]! > room[best]! ? i : best));
    const { x, y } = centres[next]!;
    const beside = centres.map((centre) => Math.hypot(centre.x - x, centre.y - y));
    room = landed.size === 0 ? beside : room.map((distance, i) => Math.min(distance, beside[i]!));
    landed.add(next);
  }
  return [...landed].map((i) => stamps[i]!);
}
