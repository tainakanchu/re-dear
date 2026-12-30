/** Choosing the five shows for the letter, and keeping places beside them for shows somebody missed. */
import type { StampItem } from "../../art/stamp.ts";
import { FIVE, fiveOf, keptOf } from "../../lib/five.ts";
import { store } from "../../state/index.ts";
import { text } from "../../text.ts";
import { hush, say } from "../quiet.ts";
import { takeOff, tell } from "../shows.ts";
import type { Options } from "./letter.ts";

/** Whether there are shows that could be on the letter instead of others. */
export const isChoice = ({ items, selected }: Options): boolean => items.length < selected.length;

/** Whether shows that are not on the letter have come since it was `seen`: nobody has chosen yet what it would send. */
export const isUnseen = ({ items, selected }: Options, seen: readonly string[]): boolean =>
  selected.some((item) => !items.includes(item) && !seen.includes(item.id));

/** Leaves a show out of the letter; it stays selected. */
export function leaveOut(item: StampItem): void {
  const state = store.getState();
  const others = fiveOf(state).filter((id) => id !== item.id);
  if (others.length === 0) {
    say(text.quiet.lastOne);
    return;
  }
  // The place stays free. A missed show that had to make room before must not come back unasked.
  store.setMissed(keptOf(state));
  store.setFavourites(others);
  tell(text.quiet.leftOut, item, () => store.setFavourites(state.favourites));
}

/** Puts one more on it. A sixth takes the place of the one put on first: five taps are enough to choose five. */
export function putOn(item: StampItem, { items, missed }: Options): void {
  const before = store.getState();
  store.setFavourites([...fiveOf(before), item.id].slice(-FIVE));
  const after = store.getState();
  // A place that was kept for a missed show may have gone to it, too.
  const gone = [...items, ...missed].find(({ id }) => ![...fiveOf(after), ...keptOf(after)].includes(id));
  if (gone) tell(text.quiet.exchanged, gone, () => store.setFavourites(before.favourites));
  // What was said before may be that this one is left out.
  else hush();
}

/** How many places a letter can keep for shows somebody could not go to: as many as it takes to have five on it. */
export const freePlaces = ({ design, items }: Pick<Options, "design" | "items">): number =>
  design === "stamps" && items.length > 0 ? Math.max(0, FIVE - items.length) : 0;

export function keepPlace(id: string): void {
  store.setMissed([...new Set([...store.getState().missed, id])]);
  // What could be undone may have been about this place.
  hush();
}

export function giveUpPlace(item: StampItem): void {
  // Those that had to make room before are forgotten as well. Otherwise the next one would move up.
  store.setMissed(keptOf(store.getState()).filter((id) => id !== item.id));
  tell(text.quiet.removed, item, () => keepPlace(item.id));
}

/** What a tap on a stamp or on a pale print offers. */
export function offerFor(options: Options, id: string) {
  const print = options.missed.find((item) => item.id === id);
  if (print) return { item: print, label: text.image.takeOff, accept: giveUpPlace };
  const item = options.items.find((one) => one.id === id);
  if (!item) return null;
  return isChoice(options)
    ? { item, label: text.image.leaveOut, accept: leaveOut }
    : { item, label: text.image.takeOff, accept: takeOff };
}
