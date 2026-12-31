import { describe, expect, it } from "vitest";
import { liftAt } from "../../../src/ui/hint.ts";

describe("the hint that something is in the envelope", () => {
  const steps = Array.from({ length: 101 }, (_, i) => liftAt(i / 100));

  it("lifts the flap to 40 of its 180 degrees and lets it fall back", () => {
    expect(steps[0]).toBe(0);
    expect(Math.max(...steps) * 180).toBeCloseTo(40);
    expect(steps[50]).toBe(Math.max(...steps));
    expect([liftAt(1), liftAt(1.2)]).toEqual([0, 0]);
  });

  it("begins and ends softly", () => {
    const fastest = Math.max(...steps.slice(1).map((lift, i) => lift - steps[i]!));
    for (const lift of [steps[1], steps[99]]) expect(lift).toBeLessThan(fastest / 20);
  });
});
