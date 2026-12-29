import { describe, expect, it } from "vitest";
import { coverCrop, toneCurve } from "../../../src/art/photo.ts";

const histogram = (from: number, to: number) => Array.from({ length: 256 }, (_, i) => (i >= from && i <= to ? 100 : 0));

describe("coverCrop", () => {
  it("fills the frame without distortion and stays inside the photo", () => {
    for (const [width, height] of [[1200, 1600], [4000, 3000], [800, 800], [300, 2000]] as const) {
      const { x, y, w, h } = coverCrop({ width, height }, 968, 990);
      expect(w / h).toBeCloseTo(968 / 990);
      expect(Math.min(x, y)).toBeGreaterThanOrEqual(0);
      expect(x + w).toBeLessThanOrEqual(width + 0.001);
      expect(y + h).toBeLessThanOrEqual(height + 0.001);
    }
  });
});

describe("toneCurve", () => {
  it("goes from soft black to near white without folding back", () => {
    for (const [from, to] of [[0, 255], [10, 90], [120, 250], [128, 128]] as const) {
      const curve = [...toneCurve(histogram(from, to))];
      expect(curve[0]).toBe(38);
      expect(curve[255]).toBe(252);
      for (let i = 1; i < 256; i++) expect(curve[i]).toBeGreaterThanOrEqual(curve[i - 1]!);
    }
  });

  it("lifts a dark photo and leaves an even one close to what it was", () => {
    expect(toneCurve(histogram(5, 110))[90]).toBeGreaterThan(130);
    expect(Math.abs(toneCurve(histogram(0, 255))[128]! - 145)).toBeLessThan(8);
  });
});
