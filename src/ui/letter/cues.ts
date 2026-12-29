/** What the envelope does on each occasion; times in ms. */
import { pace } from "../motion.ts";
import type { Cue, EnvelopePose } from "./course.ts";

/** The sheet goes in, so that another one can come out. */
export const slipIn = (): Cue[] => [{ part: "out", to: 0, at: 0, pace: pace("short", "leave") }];

/** The sheet comes out; before that, the flap has to be open. */
export function comeOut({ flap, away }: EnvelopePose): Cue[] {
  const at = flap < 1 || away > 0 ? 240 : 0;
  return [
    { part: "flap", to: 1, at: 0, pace: pace("move") },
    { part: "away", to: 0, at, pace: pace("page") },
    { part: "out", to: 1, at, pace: pace("page") },
  ];
}

/** The letter has been sent: it is put into its envelope and the flap is closed. A moment later it opens again. */
export function post(): Cue[] {
  const again = 1540;
  return [
    { part: "out", to: 0, at: 0, pace: pace("move", "leave") },
    { part: "away", to: 1, at: 0, pace: pace("move", "leave") },
    { part: "flap", to: 0, at: 420, pace: pace("move") },
    { part: "flap", to: 1, at: again, pace: pace("move") },
    { part: "away", to: 0, at: again + 240, pace: pace("page") },
    { part: "out", to: 1, at: again + 240, pace: pace("page") },
  ];
}

/** The page is opened: one may look at the closed envelope for a moment. */
export const openFirst = (): Cue[] => [
  { part: "flap", to: 1, at: 180, pace: pace("page") },
  { part: "away", to: 0, at: 480, pace: pace("page") },
  { part: "out", to: 1, at: 480, pace: pace("page") },
];
