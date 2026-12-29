/** How the envelope of a letter moves: which part goes where, and when. */
import type { Pace } from "../motion.ts";

export interface EnvelopePose {
  /** 0 the flap is closed, 1 open. */
  flap: number;
  /** 0 the sheet is in the envelope, 1 it is out. */
  out: number;
  /** 0 the envelope is where the finished picture has it, 1 it lies in the middle by itself. */
  away: number;
}

/** As in the finished picture. */
export const OPEN: EnvelopePose = { flap: 1, out: 1, away: 0 };
/** Before the letter is opened. */
export const CLOSED: EnvelopePose = { flap: 0, out: 0, away: 1 };

export interface Cue {
  part: keyof EnvelopePose;
  to: number;
  /** In ms, from the beginning of the course. Cues for the same part follow each other. */
  at: number;
  pace: Pace;
}

export interface Course {
  from: EnvelopePose;
  cues: readonly Cue[];
  begin: number;
}

/** When everything is where it was sent. */
export const endOf = ({ cues, begin }: Course): number =>
  begin + Math.max(0, ...cues.map(({ at, pace }) => at + pace.duration));

export function poseAt({ from, cues, begin }: Course, time: number): EnvelopePose {
  const pose = { ...from };
  for (const { part, to, at, pace } of cues) {
    const since = time - begin - at;
    if (since > 0) pose[part] += (to - pose[part]) * pace.ease(Math.min(1, since / pace.duration));
  }
  return pose;
}
