/**
 * A closed envelope that just lies there does not tell that something is in it. So its flap lifts a little and falls back,
 * once, when somebody has looked at the page for a while and has not scrolled.
 */
import { gently } from "../art/span.ts";

/** In ms. The title has been written by then. */
const WAIT = 2000;
const DURATION = 1000;
/** 40 degrees, as a share of half a turn. */
const LIFT = 40 / 180;

/** How far the flap is open after this share of the time. */
export const liftAt = (share: number): number => LIFT * gently(2 * Math.min(1, share));

/** Tells `lift` how far the flap is open, a while after `ready`. Returns how to call it off. */
export function hintAfter(ready: Promise<void>, lift: (flap: number) => void): () => void {
  let isOff = false;
  const callOff = () => {
    isOff = true;
  };
  // Whoever scrolls finds out without it.
  for (const sign of ["scroll", "pointerdown"]) window.addEventListener(sign, callOff, { once: true, passive: true });

  function hint(): void {
    if (isOff) return;
    let begin: number | undefined;
    requestAnimationFrame(function step(time) {
      begin ??= time;
      const share = (time - begin) / DURATION;
      lift(liftAt(share));
      if (share < 1) requestAnimationFrame(step);
    });
  }

  void ready.then(() => setTimeout(hint, WAIT));
  return callOff;
}
