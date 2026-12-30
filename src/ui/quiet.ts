import type { Undo } from "../state/index.ts";
import { createValue } from "./value.ts";

const SHOWN_MS = 6000;

export interface Notice {
  message: string;
  undo?: Undo;
  /** In ms, when it came. */
  since: number;
}

/** What the quiet bar says, if anything. */
export const notice = createValue<Notice | null>(null);

let timer: ReturnType<typeof setTimeout> | undefined;

/** Takes the notice away; if a message is given, only that one. */
export function hush(message?: string): void {
  if (message !== undefined && notice.get()?.message !== message) return;
  clearTimeout(timer);
  notice.set(null);
}

export function say(message: string, undo?: Undo): void {
  clearTimeout(timer);
  timer = setTimeout(hush, SHOWN_MS);
  notice.set({ message, undo, since: performance.now() });
}
