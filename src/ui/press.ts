import type { KeyboardEvent } from "react";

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

/** For fields whose text counts at once: all that Enter does is to put the keyboard of a phone away. */
export function leaveOnEnter(event: KeyboardEvent<HTMLInputElement>): void {
  // Safari sends the Enter that confirms a composed word after the composition, marked only by its code.
  const confirming = event.nativeEvent.isComposing || event.keyCode === 229;
  if (event.key === "Enter" && !confirming) event.currentTarget.blur();
}
