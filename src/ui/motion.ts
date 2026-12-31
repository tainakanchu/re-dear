/**
 * What moves on the page without the stylesheet knowing how, because it depends on where things are or is drawn. Times and
 * curves are those of the stylesheet, where all times are 0 for people who ask for less motion. Whatever comes from
 * another place does so by `transform`; the states in the stylesheet use `translate`, `rotate` and `scale`, so that both
 * can happen at once.
 */

type Time = "press" | "put-on" | "short" | "move" | "page" | "slide" | "unfold";
type Ease = "paper" | "leave" | "slide";

const token = (name: string): string => getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();

function milliseconds(time: Time): number {
  const value = token(`time-${time}`);
  return parseFloat(value) * (value.endsWith("ms") ? 1 : 1000);
}

export const timing = (time: Time) => ({ duration: milliseconds(time), easing: token("ease-paper") });

/** For what goes away without going anywhere. */
export const fade = () => ({ duration: milliseconds("press"), easing: token("ease-leave") });

/** How something moves that is drawn frame by frame. */
export interface Pace {
  /** In ms. */
  duration: number;
  /** The share of the way that is done after a share of the time. */
  ease: (share: number) => number;
}

/** "linear" is for movements that slow down by themselves. */
export function pace(time: Time, ease: Ease | "linear" = "paper"): Pace {
  return { duration: milliseconds(time), ease: ease === "linear" ? (share) => share : bezier(token(`ease-${ease}`)) };
}

/** A cubic-bezier() of the stylesheet as a function. */
export function bezier(curve: string): Pace["ease"] {
  const [x1 = 0, y1 = 0, x2 = 1, y2 = 1] = (curve.match(/-?\d*\.?\d+/g) ?? []).map(Number);
  const at = (s: number, a: number, b: number) => 3 * s * (1 - s) ** 2 * a + 3 * s ** 2 * (1 - s) * b + s ** 3;
  return (share) => {
    if (share <= 0 || share >= 1) return Math.min(1, Math.max(0, share));
    let [low, high] = [0, 1];
    for (let i = 0; i < 24; i++) {
      const middle = (low + high) / 2;
      if (at(middle, x1, x2) < share) low = middle;
      else high = middle;
    }
    return at(low, y1, y2);
  };
}

/** The time that all movements on the page go by, in ms. */
export const now = (): number => Number(document.timeline.currentTime ?? performance.now());

/** Runs something as soon as the answer to a tap is on the screen, so that it never holds that up. */
export function afterPaint(run: () => void): void {
  requestAnimationFrame(() => setTimeout(run));
}

/** Runs something when the page has nothing better to do. Not all browsers can tell. */
export function whenIdle(run: () => void): void {
  if ("requestIdleCallback" in window) requestIdleCallback(run, { timeout: 500 });
  else setTimeout(run, 60);
}

const drawing = new Set<object>();

/** Tells whether something that is drawn frame by frame is moving, for `quiet`. */
export function setMoving(who: object, moving: boolean): void {
  if (moving) drawing.add(who);
  else drawing.delete(who);
}

/** Work that takes longer than a frame waits for this, so that no movement stumbles over it. */
export async function quiet(): Promise<void> {
  while (drawing.size > 0) await new Promise((resolve) => setTimeout(resolve, 80));
}

/** How long, in ms, number `i` of `count` waits for its turn when one tap moves them all: at most 200 ms. */
export const turnOf = (i: number, count: number): number => i * Math.min(40, 200 / count);

/**
 * Lets an element that has just got a new place come from another one, given in px from the new one, and from another
 * size, given as a share of the new one.
 */
export function comeFrom(element: Element, x: number, y: number, size = 1): void {
  if (x === 0 && y === 0 && size === 1) return;
  // If it is still on its way, it goes on from there.
  const { m41, m42, a } = new DOMMatrixReadOnly(getComputedStyle(element).transform);
  const from = `translate(${x + m41}px, ${y + m42}px) scale(${size * a})`;
  element.animate([{ transform: from }, { transform: "none" }], timing("move"));
}

/**
 * Makes a change to the page and lets these elements move from where they were to where they are then. The change has to
 * be done when `change` returns.
 */
export function glide(elements: Iterable<Element>, change: () => void): void {
  const before = [...elements].map((element) => ({ element, box: element.getBoundingClientRect() }));
  change();
  for (const { element, box } of before) {
    const { left, top, width, height } = element.getBoundingClientRect();
    // What keeps its shape, as the letter does, grows or shrinks on its way. Anything else would be distorted.
    const isAlike = Math.abs(box.width / width - box.height / height) < 0.01;
    comeFrom(element, box.left - left, box.top - top, isAlike ? box.width / width : 1);
  }
}

/** Lets an element that has just got another height come from the one it had, as a share of the new one. */
export function stretchFrom(element: Element, share: number): void {
  if (share !== 1) element.animate([{ transform: `scaleY(${share})` }, { transform: "none" }], timing("move"));
}

/** A new list comes in with a short shift from the left (-1) or from the right (1), or only fades in (0). */
export function comeIn(list: Element, side: number): Animation {
  return list.animate(
    [
      { opacity: 0, translate: `${side * 24}px 0` },
      { opacity: 1, translate: "0 0" },
    ],
    timing("short"),
  );
}

/** The small letter has got a stamp. */
export function nod(element: Element): void {
  element.animate([{ rotate: "0deg" }, { rotate: "-7deg", offset: 0.3 }, { rotate: "0deg" }], timing("short"));
}

/** Lets what has begun to move in these elements by one tap start one after the other, all of it within 400 ms. */
export function cascade(elements: Iterable<Element>): void {
  const moving = [...elements].flatMap((element) => {
    const animations = element.getAnimations({ subtree: true });
    return animations.length > 0 ? [animations] : [];
  });
  moving.forEach((animations, i) => {
    for (const { effect } of animations) {
      const delay = effect?.getTiming().delay ?? 0;
      effect?.updateTiming({ delay: delay + turnOf(i, moving.length) });
    }
  });
}

/** Moves the page just as far as it takes to have something clear of all that lies over the list. */
export function reveal(element: Element): void {
  element.scrollIntoView({ block: "nearest", behavior: milliseconds("short") > 0 ? "smooth" : "auto" });
}

/** Whoever does one of these wants to go on alone. */
const grips = ["pointerdown", "touchstart", "wheel", "keydown"] as const;

/** When somebody has last stopped the page on its way, in ms. */
let stopped = -Infinity;

/** So soon after that a click belongs to the touch that has stopped the page. */
export const hasJustStopped = (): boolean => performance.now() - stopped < 500;

/**
 * Slides the page to where `to` says, a way that is shorter than the window in less time, and tells when it is there. The
 * first touch ends it wherever it is.
 */
export function slide(to: () => number, time: "slide" | "unfold", arrived?: () => void): void {
  const { duration, ease } = pace(time, "slide");
  const from = window.scrollY;
  // Asked on every step: what lies above may still change its height.
  const way = () => to() - from;
  const length = duration * Math.min(1, 0.3 + (0.85 * Math.abs(way())) / window.innerHeight);
  const begin = now();
  let request = requestAnimationFrame(function step() {
    const share = Math.min(1, (now() - begin) / length);
    window.scrollTo(0, from + way() * ease(share));
    if (share < 1) request = requestAnimationFrame(step);
    else {
      end();
      arrived?.();
    }
  });
  function end(): void {
    cancelAnimationFrame(request);
    setMoving(slide, false);
    for (const grip of grips) window.removeEventListener(grip, stop, true);
  }
  function stop(): void {
    // The second one of a double tap comes sooner than that, and it means the same as the first.
    if (now() - begin > 500) stopped = performance.now();
    end();
  }
  setMoving(slide, true);
  for (const grip of grips) window.addEventListener(grip, stop, { capture: true, passive: true });
}

/** Ends every movement, so that the page can be scrolled to where something will be. */
export function settle(): void {
  for (const animation of document.getAnimations()) animation.finish();
}

/** Settles when everything that is moving in the element now has come to rest. */
export async function stillness(element: Element | null): Promise<void> {
  // Some of it may be started by effects that are still to run.
  await null;
  await Promise.allSettled(element?.getAnimations({ subtree: true }).map(({ finished }) => finished) ?? []);
}
