import type { KeyboardEvent } from "react";
import { shows } from "../../../shared/data.ts";
import { monthDay, stampName } from "../../art/stamp.ts";
import { formatDate } from "../../lib/format.ts";
import { DOORS, type SelectionItem } from "../../lib/picker.ts";
import { text } from "../../text.ts";
import { listedItem } from "../shows.ts";
import { useValue } from "../value.ts";
import { freePlaces, giveUpPlace, keepPlace } from "./five.ts";
import { letter } from "./letter.ts";

const { image, picker } = text;

const listed = shows.map(({ id }) => listedItem(id));
const years = [...new Set(listed.map(({ date }) => date.slice(0, 4)))].reverse();

/** The latest year first. The shows abroad stand by themselves, as in the list of the page. */
const groups = years.flatMap((year) =>
  DOORS.map((door) => ({
    label: `${year} ${picker.doors[door]}`,
    items: listed.filter(({ date, region }) => date.startsWith(year) && (region === "TW") === (door === "tw")),
  })),
);

/** On a closed list arrows, letters and figures would choose one show after the other. Here they open it first. */
function openFirst(event: KeyboardEvent<HTMLSelectElement>): void {
  if (!/^(Arrow|Page|Home|End|\S$)/.test(event.key) || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  // Older browsers cannot be asked to open it. There the space bar does.
  event.currentTarget.showPicker?.();
}

/** Keeps places on the letter for shows somebody could not go to, chosen one at a time, and gives them up again. */
export function MissedShows() {
  const { options } = useValue(letter);
  const { selected, missed } = options;
  const isFull = missed.length === freePlaces(options);
  const known = new Set([...selected, ...missed].map(({ id }) => id));

  function choose(id: string) {
    const kept = missed.find((item) => item.id === id);
    if (kept) giveUpPlace(kept);
    else keepPlace(id);
  }

  const list = (label: string, items: readonly SelectionItem[], dateOf: (date: string) => string) =>
    items.length > 0 && (
      <optgroup key={label} label={label}>
        {items.map((item) => (
          <option key={item.id} value={item.id}>
            {dateOf(item.date)} {item.city} {stampName(item)}
          </option>
        ))}
      </optgroup>
    );

  return (
    <label className="missed">
      <span className="field-label">{image.missed}</span>
      <select value="" onChange={(event) => choose(event.target.value)} onKeyDown={openFirst}>
        <option value="">{isFull ? image.noPlaceLeft : image.keepPlace}</option>
        {list(image.takeOff, missed, formatDate)}
        {!isFull && groups.map(({ label, items }) => list(label, items.filter(({ id }) => !known.has(id)), monthDay))}
      </select>
    </label>
  );
}
