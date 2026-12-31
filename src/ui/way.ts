/**
 * The scroll unfolds the letter on the cover. The way past the cover is longer than the window, and a part of it stays
 * in view meanwhile: which one, and whether there is any, is up to the stylesheet. How far the letter is follows from
 * the layout and from how far the page has been scrolled, so it is right after a reload, too, or in another window.
 */
import { progress, type Span } from "../art/span.ts";
import { setMoving } from "./motion.ts";

/** What is to be seen of the letter. */
interface Moment {
  /** 0 it is closed, 1 it has been unfolded. */
  done: number;
  /** Down to which share of its height the words cover the picture; undefined when they stand beside it. */
  covered?: number;
}

/** All in px; places are those in the window before anything is scrolled. */
export interface Layout {
  /**
   * The height of the window while the bars of the browser are there. They come and go with the scroll, and the letter
   * must not jump by that.
   */
  high: number;
  way: { top: number; height: number };
  /** What stays in the window, that far above its lower edge: the whole cover or, on phones, the picture. */
  pinned: { bottom: number; height: number };
  /** On phones: the lower edge of the words, which lie over the picture at first. */
  words?: number;
}

/** On phones this share of the window is left at the end: without the bars of the browser the letter leaves earlier. */
const SPARE = 0.07;

/**
 * How far the page has been scrolled when the letter begins to unfold, and when that is done. On phones it waits until the
 * words have left `room` for it, a share of the picture.
 */
function spanOf({ high, way, pinned, words }: Layout, room: number): Span {
  const end = way.top + way.height + pinned.bottom - high;
  if (words === undefined) return [0, end];
  return [Math.max(0, words + pinned.bottom + room * pinned.height - high), end - SPARE * high];
}

export function momentOf(scrolled: number, layout: Layout, room: number): Moment {
  const { high, pinned, words } = layout;
  const done = progress(scrolled, spanOf(layout, room));
  return words === undefined ? { done } : { done, covered: 1 + (words - scrolled + pinned.bottom - high) / pinned.height };
}

/** How far the page has to be scrolled for so much of the letter to be `done`. */
export function placeWhen(done: number, layout: Layout, room: number): number {
  const [from, to] = spanOf(layout, room);
  return from + done * (to - from);
}

/** No step of a wheel is as long: the page has jumped to another place, as after a reload. */
const JUMP = 600;

/**
 * Where the page seems to be `ms` later when it has been scrolled from `seen` to `place`. A finger is followed at once;
 * the coarse steps of a wheel are made in a few frames.
 */
export function follow(seen: number, place: number, ms: number): number {
  const away = Math.abs(place - seen);
  if (away > JUMP) return place;
  return place - Math.sign(place - seen) * Math.max(0, away * Math.exp(-ms / 45) - 1.5 * ms);
}

/** Undefined when no part of the way stays in the window. */
export function layoutOf(way: Element): Layout | undefined {
  const parts = [...way.querySelectorAll(".cover, .cover-letter")];
  const pinned = parts.find((part) => getComputedStyle(part).position === "sticky");
  if (!pinned) return undefined;
  const { top, height } = way.getBoundingClientRect();
  // Only on phones they have a sheet of their own.
  const words = way.querySelector(".cover-page")?.getBoundingClientRect();
  return {
    high: parseFloat(getComputedStyle(way).minHeight),
    way: { top: top + window.scrollY, height },
    pinned: { bottom: parseFloat(getComputedStyle(pinned).bottom), height: pinned.getBoundingClientRect().height },
    words: words?.height ? words.bottom + window.scrollY : undefined,
  };
}

/** Tells what is to be seen of the letter, now and whenever that changes. Returns how to stop it. */
export function unfoldWithScroll(way: HTMLElement, room: number, tell: (moment: Moment) => void): () => void {
  let told: Moment | undefined;
  let seen = window.scrollY;
  /** Time of the last frame while the page is still seen somewhere else than it is. */
  let last = 0;
  let request = 0;
  let resting: ReturnType<typeof setTimeout> | undefined;
  const endOfWay = () => way.getBoundingClientRect().bottom;
  /** The height of the way, and where in the window it ended when it last had that. */
  let [height, end] = [way.offsetHeight, endOfWay()];

  function update(): void {
    const layout = layoutOf(way);
    // The window may have become too low for it: then the letter just lies there.
    const next = layout ? momentOf(seen, layout, room) : told && { done: 1 };
    if (!next || (next.done === told?.done && (next.done === 1 || next.covered === told.covered))) return;
    told = next;
    tell(next);
  }

  function frame(time: number): void {
    request = 0;
    seen = follow(seen, window.scrollY, last ? time - last : 16);
    last = seen === window.scrollY ? 0 : time;
    update();
    if (last) go();
  }

  function go(): void {
    request ||= requestAnimationFrame(frame);
    if (way.offsetHeight === height) end = endOfWay();
    // As soon as the letter is so far out of sight that the stage has let go of it, scrolling holds nothing up.
    if (!told || end < -window.innerHeight / 4) return;
    setMoving(way, true);
    clearTimeout(resting);
    resting = setTimeout(setMoving, 150, way, false);
  }

  /** When the way gets longer or shorter above the window, the list stays where it is. Not every browser sees to that. */
  function hold(): void {
    const [by, moved] = [way.offsetHeight - height, endOfWay() - end];
    if (end < 0 && Math.abs(moved - by) < Math.abs(moved)) window.scrollBy(0, by);
    [height, end] = [way.offsetHeight, endOfWay()];
  }

  // The window has got another size, or the words have when their font has come.
  const size = new ResizeObserver(() => {
    hold();
    seen = window.scrollY;
    update();
  });
  for (const element of [way, ...way.querySelectorAll(".cover-page, .cover-letter")]) size.observe(element);
  window.addEventListener("scroll", go, { passive: true });
  update();
  return () => {
    size.disconnect();
    window.removeEventListener("scroll", go);
    cancelAnimationFrame(request);
    clearTimeout(resting);
    setMoving(way, false);
  };
}
