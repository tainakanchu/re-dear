/**
 * Which shows are on the letter. Side by side in a chat, a letter with forty shows and one with a single show would look
 * like a ranking. So it holds five: whoever has been to more chooses, and nobody can tell from it how many there were.
 */
export const FIVE = 5;

/** Ids, each list in the order in which they were put on, chosen or kept. */
interface Choice {
  shows: readonly string[];
  own: readonly { id: string }[];
  /** Chosen by hand. */
  favourites: readonly string[];
}

/** In the order they were put on: those chosen by hand or, until somebody chooses, the last of all. */
export function fiveOf({ shows, own, favourites }: Choice): string[] {
  // Own shows count as put on last. Only the last one from the list comes after them: it may just have been ticked.
  const selected = [...shows.slice(0, -1), ...own.map(({ id }) => id), ...shows.slice(-1)];
  const chosen = favourites.filter((id) => selected.includes(id));
  return (selected.length > FIVE && chosen.length > 0 ? chosen : selected).slice(-FIVE);
}

/** The choice when more shows are put on. Those chosen by hand stay, and the new ones take the places that are left. */
export function choiceWith(added: readonly string[], choice: Choice): readonly string[] {
  const five = fiveOf(choice);
  const chosen = choice.favourites.filter((id) => five.includes(id) || added.includes(id));
  if (chosen.length === 0) return choice.favourites;
  const others = [...five, ...added].filter((id) => !chosen.includes(id));
  return [...others, ...chosen].slice(-FIVE);
}

/** The missed shows for which there is a place beside the others, those kept first. */
export const keptOf = ({ missed, ...choice }: Choice & { missed: readonly string[] }): string[] =>
  missed.filter((id) => !choice.shows.includes(id)).slice(0, FIVE - fiveOf(choice).length);
