import { describe, expect, it } from "vitest";
import { layoutStamps } from "../../../src/art/layout.ts";
import { PAGES } from "../../../src/art/letter.ts";
import { BEAT, covers, landingOrder, landingTimes, overlap, POSE, STAMPED_BY } from "../../../src/art/score.ts";
import { nights } from "./fixtures.ts";

const COUNTS = Array.from({ length: 220 }, (_, i) => i + 1);
const placed = (count: number) => layoutStamps(nights(count).map(({ id }) => id), PAGES.story.zone);

describe("landingTimes", () => {
  it("puts on any number of stamps in the same time", () => {
    for (const count of COUNTS) {
      const times = landingTimes(count);
      expect(times).toHaveLength(count);
      expect(times[0]).toBeGreaterThanOrEqual(6 * BEAT - 1e-9);
      expect(times.at(-1)).toBeLessThanOrEqual(STAMPED_BY + 1e-9);
      // From the fifth stamp on the last one always falls on the same beat, so nothing tells how many there are.
      if (count > 4) expect(times.at(-1)).toBeCloseTo(STAMPED_BY);
    }
  });

  it("only gets faster, and leaves the first ones time to be read", () => {
    for (const count of COUNTS.slice(1)) {
      // The stamps of a chord land together.
      const times = [...new Set(landingTimes(count))];
      const gaps = times.slice(1).map((time, i) => time - times[i]!);
      gaps.slice(1).forEach((gap, i) => expect(gap).toBeLessThanOrEqual(gaps[i]! + 1e-9));
      expect(gaps[0]).toBeGreaterThanOrEqual(BEAT - 1e-9);
      expect(times.length).toBeGreaterThanOrEqual(Math.min(13, count));
    }
  });

  it("keeps to the poses of stop motion", () => {
    for (const count of COUNTS) for (const time of landingTimes(count)) expect(time / POSE).toBeCloseTo(Math.round(time / POSE), 6);
  });
});

describe("landingOrder", () => {
  it.each([1, 3, 7, 12, 13, 14, 40, 150])("puts on all of %i stamps, each after those it covers", (count) => {
    const stamps = placed(count);
    const order = landingOrder(stamps);
    expect(order.map(({ id }) => id).sort()).toEqual(stamps.map(({ id }) => id).sort());
    const turn = new Map(order.map(({ id }, i) => [id, i]));
    stamps.forEach((above, i) => {
      for (const below of stamps.slice(0, i)) {
        if (covers(above, below)) expect(turn.get(below.id)!).toBeLessThan(turn.get(above.id)!);
      }
    });
  });

  it("scatters the first stamps of a pile over the letter", () => {
    for (const count of [24, 40, 80, 150]) {
      const [first, ...others] = landingOrder(placed(count)).slice(0, 3);
      for (const { x, y } of others) expect(Math.hypot(x - first!.x, y - first!.y)).toBeGreaterThan(300);
    }
  });
});

describe("overlap", () => {
  const stamp = (x: number, y: number, angle = 0) => ({ id: `${x} ${y}`, x, y, w: 90, h: 120, angle });
  it("knows stamps that touch from those that lie side by side, also when they are turned", () => {
    expect(overlap(stamp(0, 0), stamp(80, 0))).toBe(true);
    expect(overlap(stamp(0, 0), stamp(100, 0))).toBe(false);
    expect(overlap(stamp(0, 0, 10), stamp(100, 0, -10))).toBe(true);
    expect(overlap(stamp(0, 0), stamp(0, 130))).toBe(false);
  });

  it("can leave a rim out of account, or add one", () => {
    expect(overlap(stamp(0, 0), stamp(80, 0), 12)).toBe(false);
    expect(overlap(stamp(0, 0), stamp(95, 0), -6)).toBe(true);
    expect(covers(stamp(0, 0), stamp(84, 0))).toBe(false);
    expect(covers(stamp(0, 0), stamp(70, 0))).toBe(true);
  });
});
