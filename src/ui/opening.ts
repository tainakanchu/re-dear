/**
 * The page opens like a letter, once: the envelope on the cover is opened while the title is written by hand. The first
 * thing anybody does ends it at once.
 */
import { afterPaint } from "./motion.ts";
import { createValue } from "./value.ts";

/** "closed" until the letter is ready, "over" from the end on and for people who ask for less motion. */
export type Opening = "closed" | "begun" | "over";

const LENGTH_MS = 2700;
/** Nobody looks at a closed envelope for longer than this, even if the fonts are not there yet. */
const PATIENCE_MS = 1200;

const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const opening = createValue<Opening>(isStill ? "over" : "closed");

const signs = ["pointerdown", "keydown", "wheel", "touchmove", "scroll"] as const;

function end(): void {
  for (const sign of signs) window.removeEventListener(sign, end, true);
  if (opening.get() !== "over") opening.set("over");
}

if (!isStill) for (const sign of signs) window.addEventListener(sign, end, { capture: true, passive: true });

const seen = () =>
  new Promise<void>((resolve) => {
    const look = () => document.visibilityState === "visible" && resolve();
    document.addEventListener("visibilitychange", look);
    look();
  });

/** To be called when the closed envelope is on the page; `ready` is what the letter still waits for. */
export async function beginWhen(ready: Promise<unknown>): Promise<void> {
  await Promise.race([ready, new Promise((resolve) => setTimeout(resolve, PATIENCE_MS))]);
  await seen();
  if (opening.get() !== "closed") return;
  opening.set("begun");
  // Getting everything ready takes a moment on a slow phone; the time counts from the first frame after it.
  afterPaint(() => setTimeout(end, LENGTH_MS));
}
