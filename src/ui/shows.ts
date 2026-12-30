import { schools, showById, tourById } from "../../shared/data.ts";
import type { Show } from "../../shared/types.ts";
import { stampName, withoutYear, type StampItem } from "../art/stamp.ts";
import { keptOf } from "../lib/five.ts";
import { formatDate } from "../lib/format.ts";
import { selectionItems, type SelectionItem } from "../lib/picker.ts";
import { store, type State, type Undo } from "../state/index.ts";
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

const isStop = ({ tour }: StampItem): boolean => tour?.kind === "oneman" || tour?.kind === "coheadline";

/** What a show goes by in a message: a stop of a tour or a series by its city, everything else by its name. */
export const showName = (item: StampItem): string => (isStop(item) ? item.city : withoutYear(item.name));

/** The same where nothing around it tells of which tour it is a stop. */
export const fullName = (item: StampItem): string =>
  isStop(item) ? `${stampName(item)} ${item.city}` : withoutYear(item.name);

/** What people call the school of a campus show. One that was held in a hall outside has none. */
export const schoolOf = ({ category, venue }: Show): string | undefined =>
  category === "campus" ? schools.get(venue) : undefined;

type Message = (name: string, date: string) => string;
const about = (message: Message, item: StampItem): string => message(showName(item), formatDate(item.date));

/** Says what has happened to a show. */
export const tell = (message: Message, item: StampItem, undo: Undo): void => say(about(message, item), undo);

/** Says how the selection has changed since `before`, and which missed shows had to make room on the letter for it. */
export function tellChange(message: string, before: State, undo: Undo): void {
  const state = store.getState();
  const gone = keptOf(before).filter((id) => ![...keptOf(state), ...state.shows].includes(id));
  say([message, ...gone.map((id) => about(text.quiet.exchanged, listedItem(id)))].join("，"), undo);
}

export function takeOff(item: StampItem): void {
  const undo = store.remove(item.id);
  if (undo) tell(text.quiet.removed, item, undo);
}

/** One tap on the button of a listed show. */
export function toggleShow(id: string, button: Element): void {
  const item = listedItem(id);
  const before = store.getState();
  if (before.shows.includes(id)) {
    takeOff(item);
  } else {
    store.toggle(id);
    tellChange(about(text.quiet.stamped, item), before, () => store.remove(id));
  }
  // What is said about it must not lie on it, nor on its neighbours that are tapped next.
  reveal(button);
}
