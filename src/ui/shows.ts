import { schools, showById, tourById } from "../../shared/data.ts";
import type { Show } from "../../shared/types.ts";
import { withoutYear, type StampItem } from "../art/stamp.ts";
import { formatDate } from "../lib/format.ts";
import { selectionItems, type SelectionItem } from "../lib/picker.ts";
import { store } from "../state/index.ts";
import { text } from "../text.ts";
import { reveal } from "./motion.ts";
import { say } from "./quiet.ts";

/** Every listed show in the form that the drawings and the messages use. */
const listed: ReadonlyMap<string, SelectionItem> = new Map(
  selectionItems({ shows: [...showById.keys()], own: [] }, { showById, tourById }).map((item) => [item.id, item]),
);

export function listedItem(id: string): SelectionItem {
  const item = listed.get(id);
  if (!item) throw new Error(`Unknown show: ${id}`);
  return item;
}

/** What a show goes by in a message: a stop of a tour or a series by its city, everything else by its name. */
export const showName = ({ name, city, tour }: StampItem): string =>
  tour?.kind === "oneman" || tour?.kind === "coheadline" ? city : withoutYear(name);

/** What people call the school of a campus show. One that was held in a hall outside has none. */
export const schoolOf = ({ category, venue }: Show): string | undefined =>
  category === "campus" ? schools.get(venue) : undefined;

export function takeOff(item: StampItem): void {
  const undo = store.remove(item.id);
  if (undo) say(text.quiet.removed(showName(item), formatDate(item.date)), undo);
}

/** One tap on the button of a listed show. */
export function toggleShow(id: string, button: Element): void {
  const item = listedItem(id);
  if (store.getState().shows.includes(id)) {
    takeOff(item);
  } else {
    store.toggle(id);
    say(text.quiet.stamped(showName(item), formatDate(item.date)), () => store.remove(id));
  }
  // What is said about it must not lie on it, nor on its neighbours that are tapped next.
  reveal(button);
}
