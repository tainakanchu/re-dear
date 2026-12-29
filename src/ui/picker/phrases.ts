import type { Category, Show, Tour } from "../../../shared/types.ts";
import { text } from "../../text.ts";

/** Who else played. The spaces inside a name do not end a line. */
export function actsLine(acts: readonly string[], category: Category): string | null {
  if (acts.length === 0) return null;
  const names = [...new Set(acts)].map((act) => act.replaceAll(" ", "\u00a0")).join("、");
  return category === "oneman" ? text.picker.guests(names) : text.picker.sharedBill(names);
}

/** What a stop of a tour is remembered by besides its city: a name of its own, or who shared the bill. */
export function stopNote({ title, with: acts = [] }: Pick<Show, "title" | "with">, tour: Pick<Tour, "title" | "kind">) {
  if (title) return title.replace(tour.title, "").trim();
  return tour.kind === "coheadline" ? actsLine(acts, tour.kind) : null;
}
