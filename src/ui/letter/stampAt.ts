import type { PlacedStamp } from "../../art/layout.ts";

/** The topmost stamp under a point. */
export function stampAt(stamps: readonly PlacedStamp[], x: number, y: number): PlacedStamp | undefined {
  return stamps.findLast((stamp) => {
    // The point turned back around the centre of the stamp, so that the stamp itself is upright.
    const turn = (-stamp.angle * Math.PI) / 180;
    const dx = x - (stamp.x + stamp.w / 2);
    const dy = y - (stamp.y + stamp.h / 2);
    const across = dx * Math.cos(turn) - dy * Math.sin(turn);
    const down = dx * Math.sin(turn) + dy * Math.cos(turn);
    return Math.abs(across) <= stamp.w / 2 && Math.abs(down) <= stamp.h / 2;
  });
}
