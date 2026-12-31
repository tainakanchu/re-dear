import { describe, expect, it } from "vitest";
import { follow, momentOf, placeWhen, type Layout } from "../../../src/ui/way.ts";

describe("the way past the cover", () => {
  /** The words are 400 high, the picture 500; it stays at the lower edge of the window. The whole way is 800 long. */
  const phone: Layout = { high: 600, way: { top: 10, height: 1390 }, pinned: { bottom: 0, height: 500 }, words: 410 };
  const wide: Layout = { high: 860, way: { top: 30, height: 1600 }, pinned: { bottom: 30, height: 800 } };
  /** The letter needs half of its picture. */
  const onPhone = (scrolled: number) => momentOf(scrolled, phone, 0.5);
  const onWide = (scrolled: number) => momentOf(scrolled, wide, 0.5);

  it("begins with the closed envelope and ends with the letter a little before that leaves", () => {
    expect(onPhone(0)).toEqual({ done: 0, covered: 0.62 });
    expect(onPhone(400).covered).toBeCloseTo(-0.18);
    expect(onPhone(740).done).toBeLessThan(1);
    expect([onPhone(760).done, onPhone(1300).done]).toEqual([1, 1]);
  });

  it("waits on phones until the words have made room", () => {
    // They still cover 310 of its 500 px at first.
    expect(onPhone(60)).toEqual({ done: 0, covered: 0.5 });
    expect(onPhone(70).done).toBeGreaterThan(0);
  });

  it("unfolds a letter beside the words as long as the cover stays in the window", () => {
    expect([0, 400, 800].map(onWide)).toEqual([{ done: 0 }, { done: 0.5 }, { done: 1 }]);
  });

  it("knows how far it is to any moment of it", () => {
    expect([0, 1].map((done) => placeWhen(done, phone, 0.5))).toEqual([60, 758]);
    for (const done of [0.3, 0.945]) {
      expect(onPhone(placeWhen(done, phone, 0.5)).done).toBeCloseTo(done);
      expect(onWide(placeWhen(done, wide, 0.5)).done).toBeCloseTo(done);
    }
  });
});

describe("following the scroll", () => {
  const frame = 1000 / 60;

  it("goes along with a finger at once", () => {
    expect(follow(100, 125, frame)).toBe(125);
    expect(follow(100, 80, frame)).toBe(80);
  });

  it("makes a step of a wheel in a few frames, in either direction, and is there within 150 ms", () => {
    for (const step of [100, 300, 590, -120]) {
      let [seen, time] = [0, 0];
      while (seen !== step) {
        const next = follow(seen, step, frame);
        expect(Math.abs(step - next)).toBeLessThan(Math.abs(step - seen));
        [seen, time] = [next, time + frame];
      }
      expect(time).toBeGreaterThan(2 * frame);
      expect(time).toBeLessThan(150);
    }
  });

  it("is there at once when the page jumps, as after a reload", () => {
    expect(follow(0, 900, frame)).toBe(900);
  });
});
