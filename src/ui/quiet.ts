import type { Undo } from "../state/index.ts";
import { createValue } from "./value.ts";

const SHOWN_MS = 6000;

export interface Notice {
  message: string;
  undo?: Undo;
}

/** What the quiet bar says, if anything. */
export const notice = createValue<Notice | null>(null);

let timer: ReturnType<typeof setTimeout> | undefined;

export function hush(): void {
  clearTimeout(timer);
  notice.set(null);
}

export function say(message: string, undo?: Undo): void {
  clearTimeout(timer);
  timer = setTimeout(hush, SHOWN_MS);
  notice.set({ message, undo });
}
