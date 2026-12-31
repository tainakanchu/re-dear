import { describe, expect, it } from "vitest";
import type { ImageSize } from "../../../shared/types.ts";
import { foldOf, HEIGHT, PEEK } from "../../../src/art/envelope.ts";
import { creasesOf, edgeAt, openingAt } from "../../../src/art/fold.ts";
import { PAGES, type Page } from "../../../src/art/letter.ts";

const SIZES = Object.entries(PAGES) as [ImageSize, Page][];
const steps = Array.from({ length: 41 }, (_, i) => i / 40);

describe.each(SIZES)("the folded sheet of a %s", (_, page) => {
  const [upper, lower] = creasesOf(page);

  it("has three parts, and the one in the pocket fits into the envelope", () => {
    const [top, middle] = [upper - page.paper.y, lower - upper];
    expect(top).toBeGreaterThan(0.94 * middle);
    expect(top).toBeLessThan(middle);
    expect(PEEK + page.pocket[1] - lower).toBeLessThan(HEIGHT);
  });

  it("lies in the end as the picture has it", () => {
    const { edge, crease } = openingAt(page, 1);
    expect(edge.y).toBeCloseTo(page.paper.y);
    expect(crease.y).toBeCloseTo(upper);
    for (const { high } of [edge, crease]) expect(high).toBeCloseTo(0);
    expect(edgeAt(page, { flap: 1, out: 1, spread: 1 })).toBeCloseTo(page.paper.y);
  });

  it("hangs down to the fold of the envelope, no further, when it is out and still folded", () => {
    const { edge, crease } = openingAt(page, 0);
    expect(crease.y).toBeCloseTo(foldOf(page));
    expect(edge.y).toBeGreaterThan(lower);
  });

  it("is pulled up by its upper edge, and no part of it goes through the table", () => {
    const way = steps.map((spread) => openingAt(page, spread));
    way.slice(1).forEach(({ edge }, i) => expect(edge.y).toBeLessThan(way[i]!.edge.y));
    for (const { edge, crease } of way) {
      expect(edge.high).toBeGreaterThan(-1e-6);
      expect(crease.high).toBeGreaterThan(-1e-6);
    }
  });

  it("never gets longer than it is", () => {
    for (const spread of steps) {
      const { edge, crease } = openingAt(page, spread);
      expect(crease.y - edge.y).toBeLessThan(upper - page.paper.y + 1e-6);
      expect(Math.abs(lower - crease.y)).toBeLessThan(lower - upper + 1e-6);
    }
  });
});
