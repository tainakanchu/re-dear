import type { Undo } from "../state/index.ts";
import { createValue } from "./value.ts";

const SHOWN_MS = 6000;

/** Where on the page something was done. What is said about it stands beside that. */
export type Spot = "list" | "letter" | "sending";

export interface Notice {
  message: string;
  undo?: Undo;
  spot: Spot;
  /** In ms, when it came. */
  since: number;
}

/** What the quiet bar says, if anything. */
export const notice = createValue<Notice | null>(null);

let timer: ReturnType<typeof setTimeout> | undefined;
let spot: Spot = "list";

/** Everything that is said while `run` runs belongs to this spot. */
export function at(place: Spot, run: () => void): void {
  const before = spot;
  spot = place;
  try {
    run();
  } finally {
    spot = before;
  }
}

/** Takes the notice away; if a message is given, only that one. */
export function hush(message?: string): void {
  if (message !== undefined && notice.get()?.message !== message) return;
  clearTimeout(timer);
  notice.set(null);
}

export function say(message: string, undo?: Undo): void {
  clearTimeout(timer);
  timer = setTimeout(hush, SHOWN_MS);
  notice.set({ message, undo, spot, since: performance.now() });
}
