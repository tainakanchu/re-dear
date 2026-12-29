import { describe, expect, it } from "vitest";
import { PAGES } from "../../../src/art/letter.ts";
import { CLOSED, endOf, OPEN, poseAt, type Course } from "../../../src/ui/letter/course.ts";
import { bezier, turnOf } from "../../../src/ui/motion.ts";

const steady = (duration: number) => ({ duration, ease: (share: number) => share });

describe("the course of an envelope", () => {
  const course: Course = {
    from: OPEN,
    cues: [
      { part: "out", to: 0, at: 0, pace: steady(200) },
      { part: "flap", to: 0, at: 200, pace: steady(100) },
      { part: "out", to: 1, at: 400, pace: steady(400) },
    ],
    begin: 1000,
  };

  it("moves each part in its turn", () => {
    expect(poseAt(course, 1000)).toEqual(OPEN);
    expect(poseAt(course, 1100)).toEqual({ flap: 1, out: 0.5, away: 0 });
    expect(poseAt(course, 1250)).toEqual({ flap: 0.5, out: 0, away: 0 });
    expect(poseAt(course, 1600)).toEqual({ flap: 0, out: 0.5, away: 0 });
  });

  it("ends when the last part has arrived", () => {
    expect(endOf(course)).toBe(1800);
    expect(poseAt(course, 1800)).toEqual({ flap: 0, out: 1, away: 0 });
    expect(endOf({ from: CLOSED, cues: [], begin: 5 })).toBe(5);
  });

  it("goes on from where it is when it is sent somewhere else", () => {
    const now = poseAt(course, 1100);
    const back: Course = { from: now, cues: [{ part: "out", to: 1, at: 0, pace: steady(100) }], begin: 1100 };
    expect(poseAt(back, 1100)).toEqual(now);
    expect(poseAt(back, 1200)).toEqual(OPEN);
  });
});

describe("the curves of the stylesheet", () => {
  const paper = bezier("cubic-bezier(0.2, 0.8, 0.2, 1)");
  const leave = bezier("cubic-bezier(.5, 0, .8, .4)");

  it("begin at 0, end at 1 and never turn back", () => {
    for (const curve of [paper, leave]) {
      const way = Array.from({ length: 51 }, (_, i) => curve(i / 50));
      expect(way[0]).toBe(0);
      expect(way.at(-1)).toBe(1);
      way.slice(1).forEach((value, i) => expect(value).toBeGreaterThanOrEqual(way[i]!));
    }
  });

  it("slow down for what is laid down and speed up for what goes away", () => {
    expect(paper(0.275)).toBeCloseTo(0.8, 2);
    expect(leave(0.6125)).toBeCloseTo(0.275, 2);
  });
});

describe("a cascade", () => {
  it("has begun everywhere within 200 ms, however many there are", () => {
    expect(turnOf(0, 1)).toBe(0);
    expect(turnOf(1, 3)).toBe(40);
    for (const count of [2, 6, 40]) expect(turnOf(count - 1, count)).toBeLessThan(200);
  });
});

it("keeps both sizes of the picture equally wide, so that only its height has to move", () => {
  expect(PAGES.feed.width).toBe(PAGES.story.width);
});
