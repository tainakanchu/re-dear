import { describe, expect, it } from "vitest";
import type { ImageSize } from "../../../shared/types.ts";
import { foldOf, PEEK } from "../../../src/art/envelope.ts";
import { creasesOf, edgeAt, openingAt } from "../../../src/art/fold.ts";
import { PAGES, type Page } from "../../../src/art/letter.ts";
import type { Span } from "../../../src/art/span.ts";
import { closedAt, landingOf, placeOf, stateAt, STILL } from "../../../src/ui/letter/unfolding.ts";

const SIZES = Object.entries(PAGES) as [ImageSize, Page][];
const steps = Array.from({ length: 201 }, (_, i) => i / 200);

describe("the letter on the cover", () => {
  it("is closed at first and lies flat before it comes to rest", () => {
    expect(stateAt(0)).toEqual({ flap: 0, out: 0, spread: 0 });
    expect(stateAt(STILL)).toEqual({ flap: 1, out: 1, spread: 1 });
  });

  it("takes more time to unfold when there is nothing to be written on it", () => {
    const flatAt = (flat?: number) => steps.find((done) => stateAt(done, flat).spread === 1)!;
    expect(flatAt(0.8)).toBeCloseTo(0.8, 2);
    expect(flatAt()).toBeLessThan(0.7);
  });

  it("has its flap as far open as the scroll or a hint has it, whichever is further", () => {
    const flaps = steps.map((done) => stateAt(done).flap);
    const lifted = steps.map((done) => stateAt(done, undefined, 0.2).flap);
    expect(lifted).toEqual(flaps.map((flap) => Math.max(0.2, flap)));
    expect(stateAt(0.05, undefined, 0.2)).toMatchObject({ out: 0, spread: 0 });
  });

  it("gets all its stamps on the flat sheet, one after the other, however many there are", () => {
    const flat = steps.find((done) => stateAt(done).spread === 1)!;
    const landings = (count: number) => Array.from({ length: count }, (_, i) => landingOf(i, count));
    for (const count of [1, 2, 3, 5, 40, 200]) {
      const spans = landings(count);
      expect(spans[0]![0]).toBeGreaterThan(flat);
      spans.slice(1).forEach(([begin], i) => expect(begin).toBeGreaterThan(spans[i]![0]));
      // The last one always comes to lie at the same moment.
      expect(spans.at(-1)![1]).toBeCloseTo(landingOf(0, 1)[1]);
      expect(spans.at(-1)![1]).toBeLessThan(STILL);
      // Each one can be followed.
      for (const [from, to] of spans) expect(to - from).toBeGreaterThan(0.119);
    }
    // Few of them can be told apart.
    const [first, second] = landings(3) as [Span, Span];
    expect(second[1] - first[1]).toBeGreaterThan(0.07);
  });
});

describe.each(SIZES)("on the way of a %s", (_, page) => {
  const fold = foldOf(page);
  /** Where the upper edge of the sheet is seen on the image. */
  const edgeOn = (done: number, closed: number) => {
    const state = stateAt(done);
    const place = placeOf(page, state, closed);
    return place.fold - place.size * (fold - edgeAt(page, state));
  };

  it("the sheet does not open before it is clear of the pocket", () => {
    const [, lower] = creasesOf(page);
    for (const state of steps.map((done) => stateAt(done))) {
      const hangsTo = openingAt(page, state.spread).crease.y + (1 - state.out) * (fold + PEEK - lower);
      if (state.spread > 0) expect(hangsTo).toBeLessThan(page.pocket[0]);
    }
  });

  it("the envelope only goes down and the sheet only up, to where the picture has them", () => {
    const closed = closedAt(page);
    const foldOn = (done: number) => placeOf(page, stateAt(done), closed).fold;
    steps.slice(1).forEach((done, i) => {
      expect(foldOn(done)).toBeGreaterThanOrEqual(foldOn(steps[i]!));
      expect(edgeOn(done, closed)).toBeLessThanOrEqual(edgeOn(steps[i]!, closed) + 1e-6);
    });
    const { tilt, ...place } = placeOf(page, stateAt(1), closed);
    expect(tilt).toBeCloseTo(0);
    expect(place).toEqual({ fold, size: 1 });
    expect(edgeOn(1, closed)).toBeCloseTo(page.paper.y);
  });

  it("the closed envelope comes up below what covers the picture and then stays", () => {
    const places = steps.map((share) => closedAt(page, page.height * (1 - 2 * share)));
    places.forEach((place, i) => expect(place).toBeGreaterThan(page.height * (1 - 2 * steps[i]!) + 90));
    places.slice(1).forEach((place, i) => expect(place).toBeLessThanOrEqual(places[i]!));
    expect(places.at(-1)).toBe(places.at(-20));
    // By itself it lies higher.
    expect(closedAt(page)).toBeLessThan(places.at(-1)!);
  });
});
