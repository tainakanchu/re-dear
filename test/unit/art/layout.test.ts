import { describe, expect, it } from "vitest";
import { layoutStamps, layoutStrip, rowCounts, type PlacedStamp, type Zone } from "../../../src/art/layout.ts";
import { NAMED, STAMP } from "../../../src/art/stamp.ts";
import { nights } from "./fixtures.ts";

const tall: Zone = { x: 104, y: 380, w: 872, h: 990, bleed: 78 };
const wide: Zone = { x: 104, y: 218, w: 872, h: 770, bleed: 66 };
const ids = (count: number) => nights(count).map(({ id }) => id);
const COUNTS = [1, 2, 3, 4, 5, 7, 9, 12, 13, 14, 20, 24, 40, 60, 80, 120, 150, 300];

/** A point of a stamp, in stamp units, on the image. */
function on(stamp: PlacedStamp, u: number, v: number): [number, number] {
  const angle = (stamp.angle * Math.PI) / 180;
  const x = (u / STAMP.width - 0.5) * stamp.w;
  const y = (v / STAMP.height - 0.5) * stamp.h;
  return [
    stamp.x + stamp.w / 2 + x * Math.cos(angle) - y * Math.sin(angle),
    stamp.y + stamp.h / 2 + x * Math.sin(angle) + y * Math.cos(angle),
  ];
}

function covers(stamp: PlacedStamp, [x, y]: [number, number]): boolean {
  const angle = (-stamp.angle * Math.PI) / 180;
  const dx = x - stamp.x - stamp.w / 2;
  const dy = y - stamp.y - stamp.h / 2;
  return (
    Math.abs(dx * Math.cos(angle) - dy * Math.sin(angle)) < stamp.w / 2 &&
    Math.abs(dx * Math.sin(angle) + dy * Math.cos(angle)) < stamp.h / 2
  );
}

/** Which share of some points of each stamp, in stamp units, is not covered by the stamps above it. */
const visible = (stamps: readonly PlacedStamp[], points: [number, number][]): number[] =>
  stamps.map((stamp, i) => {
    const reach = Math.hypot(stamp.w, stamp.h);
    const above = stamps.slice(i + 1).filter(({ x, y }) => Math.hypot(x - stamp.x, y - stamp.y) < reach);
    const seen = points.filter(([u, v]) => {
      const point = on(stamp, u, v);
      return !above.some((other) => covers(other, point));
    });
    return seen.length / points.length;
  });

const grid = (columns: number[], rows: number[]) => columns.flatMap((u) => rows.map((v): [number, number] => [u, v]));
const PICTURE = grid([13, 22, 31, 40, 50, 59, 68, 77], [12, 21, 29, 38, 46, 55, 63, 72]);
const WORDS = grid([12, 21, 30, 39, 48, 57], [82, 88, 94, 100, 106, 111]);
/** Everywhere a name, a city or a date can be. */
const CAPTION = grid([9, 18, 27, 36, 45, 54, 63, 72, 80], [79, 86, 93, 100, 107, 111]);

describe("layoutStamps", () => {
  it.each(COUNTS)("places %i stamps, all of one size, on the paper or just over its edge", (count) => {
    for (const zone of [tall, wide]) {
      const stamps = layoutStamps(ids(count), zone);
      expect(stamps.map(({ id }) => id).sort()).toEqual(ids(count).sort());
      expect(new Set(stamps.map(({ w, h }) => `${w}x${h}`)).size).toBe(1);
      for (const stamp of stamps) {
        expect(stamp.h / stamp.w).toBeCloseTo(STAMP.height / STAMP.width);
        expect(Math.abs(stamp.angle)).toBeLessThan(11);
        for (const [x, y] of [on(stamp, 0, 0), on(stamp, 90, 0), on(stamp, 0, 120), on(stamp, 90, 120)]) {
          expect(x).toBeGreaterThan(zone.x - zone.bleed - 16);
          expect(x).toBeLessThan(zone.x + zone.w + zone.bleed + 16);
          expect(y).toBeGreaterThan(zone.y - 20);
          expect(y).toBeLessThan(zone.y + zone.h + 20);
        }
      }
    }
  });

  it.each(COUNTS)("buries no picture among %i stamps and leaves most words readable", (count) => {
    for (const zone of [tall, wide]) {
      const stamps = layoutStamps(ids(count), zone);
      const pictures = visible(stamps, PICTURE);
      const readable = visible(stamps, WORDS).filter((share) => share > 0.92).length / count;
      const average = pictures.reduce((sum, share) => sum + share, 0) / count;
      expect(Math.min(...pictures)).toBeGreaterThan(count <= 12 ? 0.8 : count <= 150 ? 0.2 : 0.15);
      expect(average).toBeGreaterThan(count <= 40 ? 0.8 : count <= 150 ? 0.65 : 0.6);
      expect(readable).toBeGreaterThan(count <= 24 ? 0.99 : 0.75);
    }
  });

  it.each([
    ["a story", tall, 30],
    ["the feed", wide, 24],
  ])("covers no name in %s, and makes the stamps of a pile too small for one", (_, zone, most) => {
    for (let count = 1; count <= 60; count++) {
      const stamps = layoutStamps(ids(count), zone);
      expect(stamps[0]!.w >= NAMED, `${count} stamps`).toBe(count <= most);
      if (count <= most) expect(Math.min(...visible(stamps, CAPTION)), `${count} stamps`).toBeGreaterThan(0.96);
    }
  });

  it("fills the paper from the first stamp on, and more and more over its edge", () => {
    for (const zone of [tall, wide]) {
      const share = (count: number) =>
        layoutStamps(ids(count), zone).reduce((sum, { w, h }) => sum + w * h, 0) / (zone.w * zone.h);
      expect(share(1)).toBeGreaterThan(0.45);
      expect(share(7)).toBeGreaterThan(0.45);
      expect(share(24)).toBeGreaterThan(0.95);
      expect(share(80)).toBeGreaterThan(1.3);
      const left = (count: number) => Math.min(...layoutStamps(ids(count), zone).map(({ x }) => x));
      expect(left(80)).toBeLessThan(zone.x - 40);
    }
  });

  it("does the same every time", () => {
    expect(layoutStamps(ids(40), tall)).toEqual(layoutStamps(ids(40), tall));
    expect(layoutStamps([], tall)).toEqual([]);
  });
});

describe("rowCounts", () => {
  it("spreads the longer rows", () => {
    expect(rowCounts(7, 3)).toEqual([2, 3, 2]);
    expect(rowCounts(8, 3)).toEqual([3, 2, 3]);
    expect(rowCounts(12, 4)).toEqual([3, 3, 3, 3]);
    for (let count = 1; count < 60; count++) {
      for (let rows = 1; rows <= count; rows++) {
        const lengths = rowCounts(count, rows);
        expect(lengths.reduce((sum, length) => sum + length, 0)).toBe(count);
        expect(Math.max(...lengths) - Math.min(...lengths)).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe("layoutStrip", () => {
  it("keeps up to five stamps in one row inside its zone", () => {
    const zone = { x: 100, y: 900, w: 880, h: 310 };
    for (let count = 0; count <= 5; count++) {
      const stamps = layoutStrip(ids(count), zone);
      expect(stamps.map(({ id }) => id)).toEqual(ids(count));
      if (count > 0) expect(Math.min(...visible(stamps, CAPTION))).toBeGreaterThan(0.96);
      for (const { x, y, w, h } of stamps) {
        expect(w).toBeGreaterThanOrEqual(NAMED);
        expect(x).toBeGreaterThanOrEqual(zone.x - 0.01);
        expect(x + w).toBeLessThanOrEqual(zone.x + zone.w + 0.01);
        expect(y).toBeGreaterThan(zone.y - 20);
        expect(y + h).toBeLessThan(zone.y + zone.h + 20);
      }
    }
  });
});
