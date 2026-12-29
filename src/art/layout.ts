/** Where the stamps go: from one large stamp to an envelope covered in them. */
import { seeded, STAMP, stampTilt } from "./stamp.ts";

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PlacedStamp extends Rect {
  id: string;
  /** Degrees, clockwise, around the centre of the rectangle. */
  angle: number;
}

export interface Zone extends Rect {
  /** How far a crowd of stamps may reach over the left and right side. */
  bleed: number;
}

const ASPECT = STAMP.width / STAMP.height;

/** Up to here the stamps lie side by side; more of them become a pile. */
const CALM = 12;

const mix = (from: number, to: number, t: number) => from + (to - from) * t;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Rows as even as possible, the longer ones spread between the shorter ones. */
export function rowCounts(count: number, rows: number): number[] {
  const longer = count % rows;
  const upTo = (row: number) => Math.floor((row * longer) / rows + 0.5);
  return Array.from({ length: rows }, (_, row) => Math.floor(count / rows) + upTo(row + 1) - upTo(row));
}

/** One, two and three stamps: height and centres as fractions of the zone, for tall and for squarish zones. */
const FEW: Record<number, { size: number; at: [number, number][] }[]> = {
  1: [
    { size: 0.9, at: [[0.5, 0.5]] },
    { size: 0.98, at: [[0.5, 0.5]] },
  ],
  2: [
    { size: 0.58, at: [[0.27, 0.31], [0.73, 0.69]] },
    { size: 0.76, at: [[0.26, 0.4], [0.74, 0.6]] },
  ],
  3: [
    { size: 0.49, at: [[0.24, 0.26], [0.75, 0.42], [0.36, 0.75]] },
    { size: 0.55, at: [[0.18, 0.3], [0.5, 0.51], [0.82, 0.71]] },
  ],
};

function placeFew(ids: readonly string[], zone: Rect): PlacedStamp[] {
  const { size, at } = FEW[ids.length]![zone.h > zone.w ? 0 : 1]!;
  const h = zone.h * size;
  const w = h * ASPECT;
  return ids.map((id, i) => {
    const [cx, cy] = at[i]!;
    return { id, x: zone.x + zone.w * cx - w / 2, y: zone.y + zone.h * cy - h / 2, w, h, angle: stampTilt(id) };
  });
}

function placeRows(ids: readonly string[], zone: Rect): PlacedStamp[] {
  const gap = 1.06;
  const widest = (rows: number) =>
    Math.min(zone.w / (1 + (Math.ceil(ids.length / rows) - 1) * gap), (zone.h / (1 + (rows - 1) * gap)) * ASPECT);
  const rows = ids.map((_, i) => i + 1).reduce((best, next) => (widest(next) > widest(best) ? next : best));
  const w = widest(rows);
  const h = w / ASPECT;
  // Room that is left goes between the stamps, up to a point.
  const step = (length: number, size: number, count: number) =>
    count === 1 ? 0 : Math.min(size * 1.2, (length - size) / (count - 1));
  const stepX = step(zone.w, w, Math.ceil(ids.length / rows));
  const stepY = step(zone.h, h, rows);
  let next = 0;
  return rowCounts(ids.length, rows).flatMap((length, row) =>
    Array.from({ length }, (_, column) => {
      const id = ids[next++]!;
      return {
        id,
        x: zone.x + (zone.w - w) / 2 + stepX * (column - (length - 1) / 2) + seeded(id, "x") * w * 0.02,
        y: zone.y + (zone.h - h) / 2 + stepY * (row - (rows - 1) / 2) + seeded(id, "y") * h * 0.02,
        w,
        h,
        angle: stampTilt(id),
      };
    }),
  );
}

/** Points that make a stamp recognisable, in stamp units: a grid over the picture, then the start of the city. */
const MARKS: readonly [x: number, y: number][] = [
  ...[17, 36, 54, 73].flatMap((x) => [17, 36, 56, 75].map((y): [number, number] => [x, y])),
  ...[12, 24, 36].flatMap((x) => [91, 101].map((y): [number, number] => [x, y])),
];
const PICTURE_MARKS = 0xffff;
const CITY_WEIGHT = 0.9;
const ALL_MARKS = 16 + 6 * CITY_WEIGHT;

function countBits(bits: number): number {
  let count = 0;
  for (let rest = bits; rest !== 0; rest &= rest - 1) count++;
  return count;
}

/** Which marks of `below` lie under `above`, as a bit set. */
function hiddenMarks(below: PlacedStamp, above: PlacedStamp): number {
  if (Math.hypot(below.x - above.x, below.y - above.y) > Math.hypot(below.w, below.h)) return 0;
  const a = (below.angle * Math.PI) / 180;
  const b = (-above.angle * Math.PI) / 180;
  let bits = 0;
  MARKS.forEach(([mx, my], i) => {
    const ux = (mx / STAMP.width - 0.5) * below.w;
    const uy = (my / STAMP.height - 0.5) * below.h;
    const dx = below.x - above.x + ux * Math.cos(a) - uy * Math.sin(a);
    const dy = below.y - above.y + ux * Math.sin(a) + uy * Math.cos(a);
    const inX = Math.abs(dx * Math.cos(b) - dy * Math.sin(b)) < above.w / 2;
    const inY = Math.abs(dx * Math.sin(b) + dy * Math.cos(b)) < above.h / 2;
    if (inX && inY) bits |= 1 << i;
  });
  return bits;
}

/**
 * Drawing order in which as much as possible of every stamp can be seen. Neighbours trade places as long as
 * that helps; showing a little more of a buried stamp counts for more than showing all of a visible one.
 */
function unburied(stamps: readonly PlacedStamp[]): PlacedStamp[] {
  const height = stamps.map(({ id, y, h }) => seeded(id, "z") - y / h);
  const covers = stamps.map((below, i) =>
    stamps.flatMap((above, j) => {
      const bits = i === j ? 0 : hiddenMarks(below, above);
      return bits ? [{ j, bits }] : [];
    }),
  );
  const near = stamps.map(() => new Set<number>());
  covers.forEach((above, i) => {
    for (const { j } of above) {
      near[i]!.add(j);
      near[j]!.add(i);
    }
  });
  const worth = (i: number) => {
    let hidden = 0;
    for (const { j, bits } of covers[i]!) if (height[j]! > height[i]!) hidden |= bits;
    const lost = countBits(hidden & PICTURE_MARKS) + countBits(hidden & ~PICTURE_MARKS) * CITY_WEIGHT;
    return -1 / (1.12 - lost / ALL_MARKS);
  };
  for (let round = 0; round < 4; round++) {
    let better = false;
    for (const i of stamps.keys()) {
      for (const j of near[i]!) {
        if (j < i) continue;
        // The two are neighbours of each other, so both are in here.
        const affected = new Set([...near[i]!, ...near[j]!]);
        const total = () => {
          let sum = 0;
          for (const k of affected) sum += worth(k);
          return sum;
        };
        const before = total();
        [height[i], height[j]] = [height[j]!, height[i]!];
        if (total() > before + 1e-9) better = true;
        else [height[i], height[j]] = [height[j]!, height[i]!];
      }
    }
    if (!better) break;
  }
  return stamps.map((stamp, i) => ({ stamp, z: height[i]! })).sort((a, b) => a.z - b.z).map(({ stamp }) => stamp);
}

function placePile(ids: readonly string[], zone: Zone): PlacedStamp[] {
  const count = ids.length;
  const crowd = (count - CALM + 1) / (count + 19);
  const reach = zone.bleed * Math.min(1, crowd * 1.5);
  const area = { x: zone.x - reach, y: zone.y, w: zone.w + 2 * reach, h: zone.h };
  // All stamps together cover this many times the area.
  const cover = mix(0.88, 1.62, crowd);
  const shake = mix(0.1, 0.9, crowd);
  const w = Math.sqrt((cover * area.w * area.h * ASPECT) / count);
  const h = w / ASPECT;
  const rows = Math.max(1, Math.round(Math.sqrt((count * area.h * w) / (area.w * h))));
  const lengths = rowCounts(count, rows);

  // Even rows, shaken, then pushed apart: evenly spread without looking like a table.
  let next = 0;
  const spots = lengths.flatMap((length, row) =>
    Array.from({ length }, (_, column) => {
      const id = ids[next++]!;
      const ragged = { x: 0.16 * w * Math.abs(seeded(id, "left")), y: 0.1 * h * Math.abs(seeded(id, "top")) };
      const span = { x: area.w - w, y: area.h - h };
      const minX = area.x + ragged.x;
      const minY = area.y + ragged.y;
      return {
        id,
        x: area.x + (span.x * (column + 0.5)) / length + (seeded(id, "x") * span.x * shake) / length,
        y: area.y + (span.y * (row + 0.5)) / rows + (seeded(id, "y") * span.y * shake) / rows,
        minX,
        minY,
        maxX: area.x + span.x - ragged.x,
        maxY: area.y + span.y - ragged.y,
      };
    }),
  );
  const near = Math.sqrt((area.w * area.h) / (w * h * count)) * 1.12;
  for (let round = 0; round < 60; round++) {
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const a = spots[i]!;
        const b = spots[j]!;
        const dx = (b.x - a.x) / w;
        const dy = (b.y - a.y) / h;
        const distance = Math.hypot(dx, dy) || 0.01;
        if (distance >= near) continue;
        const push = ((near - distance) / distance) * 0.22;
        a.x -= dx * push * w;
        a.y -= dy * push * h;
        b.x += dx * push * w;
        b.y += dy * push * h;
      }
    }
    for (const spot of spots) {
      spot.x = clamp(spot.x, spot.minX, spot.maxX);
      spot.y = clamp(spot.y, spot.minY, spot.maxY);
    }
  }
  const lean = mix(1.2, 3.6, crowd);
  return unburied(spots.map(({ id, x, y }) => ({ id, x, y, w, h, angle: stampTilt(id) * lean })));
}

/** A single row for the cover: a few stamps gather on the right, more of them fill the width. */
export function layoutStrip(ids: readonly string[], zone: Rect): PlacedStamp[] {
  const step = ids.length > 4 ? 0.94 : 1.04;
  const w = Math.min(zone.h * ASPECT, zone.w / (1 + (ids.length - 1) * step));
  const h = w / ASPECT;
  const right = zone.x + zone.w - w;
  return ids.map((id, i) => ({
    id,
    x: right - (ids.length - 1 - i) * w * step,
    y: zone.y + (zone.h - h) / 2 + seeded(id, "y") * h * 0.05,
    w,
    h,
    angle: stampTilt(id) * 1.3,
  }));
}

/** Stamps in reading order become places on the image, in drawing order: later ones lie on top. */
export function layoutStamps(ids: readonly string[], zone: Zone): PlacedStamp[] {
  if (ids.length === 0) return [];
  // The first ones on top, so that the corner that gets covered is the empty one of the next picture.
  if (ids.length in FEW && (ids.length === 1 || zone.h > zone.w * 0.75)) return placeFew(ids, zone).reverse();
  return ids.length <= CALM ? placeRows(ids, zone) : placePile(ids, zone);
}
