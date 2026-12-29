import { showById, tourById } from "../../shared/data.ts";
import { eventName, type StampItem } from "../art/stamp.ts";
import { formatDate } from "../lib/format.ts";
import { selectionItems, type SelectionItem } from "../lib/picker.ts";
import { store } from "../state/index.ts";
import { text } from "../text.ts";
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

/** What a show goes by in a message: the name of the event, else the city. */
export const showName = (item: StampItem): string => eventName(item) ?? item.city;

export function takeOff(item: StampItem): void {
  const undo = store.remove(item.id);
  if (undo) say(text.quiet.removed(showName(item), formatDate(item.date)), undo);
}

/** One tap on a listed show. */
export function toggleShow(id: string): void {
  const item = listedItem(id);
  if (store.getState().shows.includes(id)) {
    takeOff(item);
    return;
  }
  store.toggle(id);
  say(text.quiet.stamped(showName(item), formatDate(item.date)), () => store.remove(id));
}
