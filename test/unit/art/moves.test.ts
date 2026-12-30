import { beforeAll, describe, expect, it, vi } from "vitest";
import type { ImageSize } from "../../../shared/types.ts";
import { drawEnvelope, moveEnvelope } from "../../../src/art/envelope.ts";
import { between, landing, restingPose, type StampPose } from "../../../src/art/landing.ts";
import { drawBlankSheet, PAGES, type LetterOptions, type Page } from "../../../src/art/letter.ts";
import { letterText } from "../../../src/art/messages.ts";
import { Recorder } from "./fixtures.ts";

beforeAll(() => vi.stubGlobal("Path2D", class {}));

class Paper extends Recorder {
  transform() {}
}

const SIZES = Object.entries(PAGES) as [ImageSize, Page][];

const letter = (size: ImageSize): LetterOptions => ({ items: [], name: "", design: "stamps", size, siteLabel: "example.org" });

/** Where the small print of the sheet is drawn. */
function smallPrint(size: ImageSize, state: { flap: number; out: number }, away = 0): { left: number; y: number } {
  const paper = new Paper();
  const ctx = paper.context;
  moveEnvelope(ctx, PAGES[size], away);
  drawEnvelope(ctx, PAGES[size], state, () => drawBlankSheet(ctx, letter(size)));
  const { left, y } = paper.written.find(({ text }) => text === letterText.footer.page)!;
  return { left, y };
}

describe.each(SIZES)("the envelope of a %s", (size, page) => {
  it("leaves the sheet where the picture has it when it is all the way out", () => {
    const paper = new Paper();
    drawBlankSheet(paper.context, letter(size));
    const { left, y } = paper.written.find(({ text }) => text === letterText.footer.page)!;
    expect(smallPrint(size, { flap: 1, out: 1 })).toEqual({ left, y });
  });

  it("holds the sheet, which comes out steadily", () => {
    const heights = [0, 0.25, 0.5, 0.75, 1].map((out) => smallPrint(size, { flap: 1, out }).y);
    expect(heights).toEqual([...heights].sort((a, b) => b - a));
    // The upper edge of the sheet starts between the fold and the lower edge of the picture.
    const edge = page.paper.y + heights[0]! - heights.at(-1)!;
    expect(edge).toBeGreaterThan(page.pocket[0] - 30);
    expect(edge).toBeLessThan(page.pocket[1]);
  });

  it("lies in the middle, with room for the open flap, before it moves to the lower edge", () => {
    const rest = smallPrint(size, { flap: 1, out: 0 }).y;
    const middle = smallPrint(size, { flap: 1, out: 0 }, 1).y;
    const fold = page.pocket[0] + middle - rest;
    expect(fold).toBeGreaterThan(480);
    expect(fold).toBeLessThan(page.height * 0.45);
  });
});

describe("a stamp on its way", () => {
  const rest = restingPose({ id: "a", x: 100, y: 200, w: 90, h: 120, angle: 2 });
  const held: StampPose = { x: 700, y: 1900, w: 60, angle: 20, lift: 1 };

  it("leaves the hand and ends in its place", () => {
    expect(rest).toEqual({ x: 145, y: 260, w: 90, angle: 2, lift: 0 });
    expect(landing(held, rest, 0)).toEqual(held);
    for (const [key, value] of Object.entries(landing(held, rest, 1))) expect(value).toBeCloseTo(rest[key as keyof StampPose]);
  });

  it("comes closer all the time and is over its place before it is put down", () => {
    const way = Array.from({ length: 21 }, (_, i) => landing(held, rest, i / 20));
    const distance = way.map(({ x, y }) => Math.hypot(x - rest.x, y - rest.y));
    distance.slice(1).forEach((value, i) => expect(value).toBeLessThanOrEqual(distance[i]! + 1e-9));
    for (const { x, y, lift } of way) if (lift < 0.9) expect(Math.hypot(x - rest.x, y - rest.y)).toBeLessThan(20);
  });

  it("makes room in a straight line", () => {
    expect(between(held, rest, 0)).toEqual(held);
    expect(between(held, rest, 1)).toEqual(rest);
    expect(between(held, rest, 0.5)).toEqual({ x: 422.5, y: 1080, w: 75, angle: 11, lift: 0.5 });
  });
});
