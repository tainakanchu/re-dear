import type { KeyboardEvent } from "react";
import { afterPaint } from "./motion.ts";

/** So soon after a change a tap was aimed at what was there before, or it is the second one of a double tap. */
const AIMING_MS = 500;

/** Whether a tap was meant for what something is, or where it is, since a moment in ms. */
export const isMeantSince = (moment: number, { timeStamp }: { timeStamp: number }): boolean =>
  timeStamp - moment > AIMING_MS;

/** Marks the page while it is used by finger or mouse, until a key is pressed: Safari cannot tell where rings are of use. */
export function watchPresses(page: HTMLElement): void {
  page.addEventListener("pointerdown", () => page.toggleAttribute("data-pressed", true), { capture: true, passive: true });
  page.addEventListener("keydown", () => page.toggleAttribute("data-pressed", false), { capture: true });
}

/** Two taps on the same spot can be this far apart, in px. */
const SPOT_PX = 24;

/** The button, link or label that an element is a part of, or only itself. */
const wholeOf = (part: Element | null): Element | null => part?.closest("button, a, label") ?? part;
const wholeAt = (x: number, y: number): Element | null => wholeOf(document.elementFromPoint(x, y));

/**
 * Leaves out a tap on what the one before has just brought under the finger: it is the second one of a double tap. As
 * long as nothing has changed there it counts, because somebody has missed a small button and tries again.
 */
export function ignoreStrayTaps(page: HTMLElement): void {
  const none = { x: 0, y: 0, hit: null as Element | null, answered: -Infinity };
  /** The tap before; `answered` is when its answer could first be seen, in ms. */
  let last = none;

  function judge(event: MouseEvent): void {
    const { type, target, detail, clientX: x, clientY: y } = event;
    // Keys and scripts press without a place.
    if (detail === 0) return;
    const hit = wholeOf(target as Element);
    const isStray =
      Math.hypot(x - last.x, y - last.y) <= SPOT_PX &&
      !isMeantSince(last.answered, event) &&
      hit !== last.hit &&
      wholeAt(last.x, last.y) !== last.hit;
    if (isStray) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    // When a mouse slips off a button, the click goes to whatever is around that and does nothing.
    if (type !== "click" || wholeAt(x, y) !== hit) return;
    const tap = { x, y, hit, answered: Infinity };
    last = tap;
    afterPaint(() => {
      tap.answered = performance.now();
    });
  }

  page.addEventListener("click", judge, { capture: true });
  // Comes before the click and moves the focus: into a field, that brings up the keyboard of a phone.
  page.addEventListener("mousedown", judge, { capture: true });

  // Whoever has scrolled in between, with a finger, a wheel or a key, means what is there now.
  const forget = () => {
    last = none;
  };
  for (const type of ["pointercancel", "wheel", "keydown"]) {
    page.addEventListener(type, forget, { capture: true, passive: true });
  }
}

/** For fields whose text counts at once: all that Enter does is to put the keyboard of a phone away. */
export function leaveOnEnter(event: KeyboardEvent<HTMLInputElement>): void {
  // Safari sends the Enter that confirms a composed word after the composition, marked only by its code.
  const confirming = event.nativeEvent.isComposing || event.keyCode === 229;
  if (event.key === "Enter" && !confirming) event.currentTarget.blur();
}
