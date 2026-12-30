import { timing } from "../motion.ts";

export interface Unfolding {
  /** How much of the room can be seen by now, in px; null when the movement is over. */
  seen: () => number | null;
  stop: () => void;
}

/**
 * Uncovers what is in the room of a fold, or covers it. The page has its new layout already: only the lower edge of the
 * room moves, and what comes after it moves along, while everything in the room stays in its place. `seen` is how much
 * of it could be seen before, in px.
 */
export function unfold(room: HTMLElement, open: boolean, seen: number): Unfolding | null {
  const edge = room.firstElementChild;
  const inside = edge?.firstElementChild;
  if (!(edge instanceof HTMLElement) || !inside) return null;
  const { left, right } = room.getBoundingClientRect();
  const { height } = edge.getBoundingClientRect();
  const top = topOf(room);
  // Nobody sees what moves beyond the end of the window.
  const end = Math.min(height, Math.max(0, window.innerHeight - top));
  const [from, to] = [Math.min(seen, end), open ? end : 0];
  if (from === to || top + height < 0) return null;

  const options = timing(open ? "move" : "short");
  const move = (element: Element, start: number, stop: number, composite: CompositeOperation = "replace") =>
    element.animate([{ transform: `translateY(${start}px)` }, { transform: `translateY(${stop}px)` }], {
      ...options,
      composite,
    });
  const lower = move(edge, from - height, to - height);
  const movements = [lower, move(inside, height - from, height - to)];
  const place = open ? -height : 0;
  const carried = shiftOf(room);
  for (const element of following(room)) {
    const box = element.getBoundingClientRect();
    // Another fold may be moving it as well. If that one only moves the room, because this was out of sight, it catches up.
    const along = element.getAnimations().length > 0;
    const start = place + from + (along ? 0 : carried - shiftOf(element));
    const goal = place + to;
    const highest = topOf(element) + Math.min(start, goal);
    if (box.left >= right || box.right <= left || highest >= window.innerHeight) continue;
    movements.push(move(element, start, goal, along ? "add" : "replace"));
  }

  // Safari before version 16 only knows the first one.
  edge.style.overflow = "hidden";
  edge.style.overflow = "clip";
  const stop = () => {
    edge.style.overflow = "";
    for (const movement of movements) movement.cancel();
  };
  // Stopped halfway, it is up to the next movement.
  lower.finished.then(stop, () => {});
  return {
    seen() {
      const progress = lower.effect?.getComputedTiming().progress;
      return typeof progress === "number" ? from + (to - from) * progress : null;
    },
    stop,
  };
}

/** How far below its place something is by now, because a fold above it is still on its way, in px. */
function shiftOf(element: Element): number {
  let shift = 0;
  for (let at: Element | null = element; at; at = at.parentElement) {
    shift += new DOMMatrixReadOnly(getComputedStyle(at).transform).m42;
  }
  return shift;
}

/** The upper edge of something, now or when it has come to its place, whichever is higher. */
const topOf = (element: Element): number => element.getBoundingClientRect().top - Math.max(0, shiftOf(element));

/** What comes after an element in the flow of the page. */
function* following(element: Element): Generator<Element> {
  for (let at: Element | null = element; at; at = at.parentElement) {
    for (let next = at.nextElementSibling; next; next = next.nextElementSibling) {
      const { display, position } = getComputedStyle(next);
      if (display === "contents") yield* next.children;
      else if (position !== "fixed") yield next;
    }
  }
}
