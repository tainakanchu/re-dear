import { describe, expect, it } from "vitest";
import type { StampPose } from "../../../src/art/landing.ts";
import { advance, isOver, poseOf, rearrange, settled, type Paces, type Tracks } from "../../../src/ui/letter/tracks.ts";

const linear = (share: number) => share;
const paces: Paces = {
  glide: { duration: 400, ease: linear },
  land: { duration: 400, ease: linear },
  drop: { duration: 200, ease: linear },
  lift: { duration: 200, ease: linear },
};

const at = (x: number, w = 100): StampPose => ({ x, y: 0, w, angle: 0, lift: 0 });
const place = (id: string, x: number) => ({ id, rest: at(x) });
const hand = { ...at(-1000), lift: 1, alpha: 1 };
const fromHand = (begin: number) => () => ({ way: "land", from: hand, begin }) as const;
const nobody = () => {
  throw new Error("Nothing should arrive");
};
const xOf = (tracks: Tracks, id: string, time: number) => poseOf(tracks.get(id)!, time, paces).x;

describe("stamps that lie still", () => {
  it("are in their places and need no more frames", () => {
    const tracks = settled([place("a", 10), place("b", 20)]);
    expect(xOf(tracks, "a", 0)).toBe(10);
    expect(advance(tracks, 0, paces)).toBe(false);
  });
});

describe("putting one on", () => {
  const before = settled([place("a", 0), place("c", 100)]);
  const tracks = rearrange(before, [place("a", 0), place("b", 100), place("c", 200)], 1000, paces, fromHand(1000));

  it("keeps the drawing order of the letter", () => {
    expect([...tracks.keys()]).toEqual(["a", "b", "c"]);
  });

  it("lets the others make room from where they were", () => {
    expect(xOf(tracks, "c", 1000)).toBe(100);
    expect(xOf(tracks, "c", 1200)).toBe(150);
    expect(xOf(tracks, "c", 1400)).toBe(200);
  });

  it("brings the new one from the hand to its place", () => {
    expect(poseOf(tracks.get("b")!, 1000, paces)).toMatchObject({ x: -1000, lift: 1 });
    const landed = poseOf(tracks.get("b")!, 1400, paces);
    expect(landed.x).toBeCloseTo(100);
    expect(landed).toMatchObject({ lift: 0, alpha: 1 });
  });

  it("comes to rest", () => {
    const moving = new Map(tracks);
    expect(advance(moving, 1399, paces)).toBe(true);
    expect(advance(moving, 1400, paces)).toBe(false);
  });
});

describe("one tap after the other", () => {
  it("goes on from where things are", () => {
    const first = rearrange(settled([place("a", 0)]), [place("a", 100)], 0, paces, nobody);
    const second = rearrange(first, [place("a", 300)], 200, paces, nobody);
    expect(xOf(second, "a", 200)).toBe(xOf(first, "a", 200));
    expect(xOf(second, "a", 600)).toBe(300);
  });

  it("lands a stamp where it was sent and then lets it make room too", () => {
    const flying = rearrange(new Map(), [place("a", 100)], 0, paces, fromHand(0));
    const tracks = rearrange(flying, [place("a", 300)], 100, paces, nobody);
    expect(xOf(tracks, "a", 399)).toBeCloseTo(100, 0);
    expect(advance(tracks, 400, paces)).toBe(true);
    expect(xOf(tracks, "a", 400)).toBe(100);
    expect(xOf(tracks, "a", 800)).toBe(300);
    expect(advance(tracks, 800, paces)).toBe(false);
  });

  it("waits for its turn in a cascade", () => {
    const tracks = rearrange(new Map(), [place("a", 100)], 0, paces, fromHand(150));
    expect(xOf(tracks, "a", 100)).toBe(-1000);
    expect(isOver(tracks.get("a")!, 549, paces)).toBe(false);
    expect(isOver(tracks.get("a")!, 550, paces)).toBe(true);
  });
});

describe("taking one off", () => {
  const before = settled([place("a", 0), place("b", 100)]);
  const lifted = () => rearrange(before, [place("a", 50)], 0, paces, nobody);

  it("lifts it above the others, turns it and lets it fade", () => {
    const tracks = lifted();
    expect([...tracks.keys()]).toEqual(["a", "b"]);
    const half = poseOf(tracks.get("b")!, 100, paces);
    expect(half.alpha).toBe(0.5);
    expect(half.lift).toBe(0.5);
    expect(half.angle).toBeGreaterThan(0);
  });

  it("is gone when it has faded", () => {
    const tracks = lifted();
    advance(tracks, 200, paces);
    expect([...tracks.keys()]).toEqual(["a"]);
  });

  it("puts it down again if it is wanted back at once", () => {
    const tracks = rearrange(lifted(), [place("a", 0), place("b", 100)], 100, paces, nobody);
    expect(poseOf(tracks.get("b")!, 100, paces)).toMatchObject({ alpha: 0.5, lift: 0.5 });
    expect(poseOf(tracks.get("b")!, 300, paces)).toMatchObject({ alpha: 1, lift: 0 });
  });
});

it("moves nothing for people who ask for less motion", () => {
  const still = { duration: 0, ease: linear };
  const none: Paces = { glide: still, land: still, drop: still, lift: still };
  const tracks = rearrange(settled([place("a", 0), place("b", 50)]), [place("a", 100)], 0, none, nobody);
  expect(poseOf(tracks.get("a")!, 0, none).x).toBe(100);
  expect(advance(tracks, 0, none)).toBe(false);
  expect([...tracks.keys()]).toEqual(["a"]);
});
