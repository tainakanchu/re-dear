import type { Category, Show, Tour } from "../../../shared/types.ts";
import { text } from "../../text.ts";

/**
 * Where a line may end without tearing a phrase apart: after punctuation, before a bracket, and at a
 * space next to a Chinese character unless it is inside brackets.
 */
const BREAKS = /(?<=[，、：》])(?=.)|(?=（)|( )(?:(?=\p{Script=Han})|(?<=\p{Script=Han} ))(?![^（]*）)/u;

/** The clauses of a line, with the space between two of them, or undefined for none, in every second place. */
export const clauses = (line: string): (string | undefined)[] => line.split(BREAKS);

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
