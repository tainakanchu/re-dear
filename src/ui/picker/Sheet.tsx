import { memo, useId, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { SceneSvg } from "../../art/SceneSvg.tsx";
import { formatDate } from "../../lib/format.ts";
import type { TourSheet } from "../../lib/picker.ts";
import { store } from "../../state/index.ts";
import { text } from "../../text.ts";
import { cascade } from "../motion.ts";
import { tellChange } from "../shows.ts";
import { motifPicture } from "../stampPicture.ts";
import { useStore } from "../useStore.ts";
import { Clauses } from "./Clauses.tsx";
import { stopNote } from "./phrases.ts";
import { Stamp } from "./Stamp.tsx";

/** The shows of one tour, like a sheet of stamps. */
export const Sheet = memo(function Sheet({ sheet }: { sheet: TourSheet }) {
  const { tour, shows, stops } = sheet;
  const heading = useId();
  // With some stops filtered away, select all would also put on stamps that are out of sight.
  const complete = shows.length === stops.length;
  const venues = [...new Set(shows.map(({ venue }) => venue))];
  return (
    <div className="sheet" role="group" aria-labelledby={heading}>
      <header>
        <SceneSvg className="sheet-motif" scene={motifPicture(tour.motif)} overflow="hidden" />
        <div>
          <h4 id={heading} className="tour-title">
            {tour.title}
          </h4>
          {tour.subtitle && <p>{tour.subtitle}</p>}
          <p className="sheet-venues venue">{venues.join("、")}</p>
        </div>
        {complete && stops.length > 1 && <SelectAll sheet={sheet} describedBy={heading} />}
        <Notes sheet={sheet} />
      </header>
      <div className="stamps">
        {shows.map((show) => (
          <Stamp key={show.id} show={show} />
        ))}
      </div>
    </div>
  );
});

/** Tells stops apart that their city does not: said once if it holds for all of them, else with the date. */
function Notes({ sheet: { tour, shows } }: { sheet: TourSheet }) {
  const notes = shows.flatMap(({ id, date, ...show }) => {
    const note = stopNote(show, tour);
    return note ? [{ id, date, note }] : [];
  });
  const [first] = notes;
  if (!first) return null;
  const same = notes.length === shows.length && notes.every(({ note }) => note === first.note);
  return (
    <div className="notes">
      {(same ? [first] : notes).map(({ id, date, note }) => (
        <p key={id}>
          {!same && <span className="note-date">{formatDate(date)}</span>}
          <span>
            <Clauses>{note}</Clauses>
          </span>
        </p>
      ))}
    </div>
  );
}

function SelectAll({ sheet: { tour, stops }, describedBy }: { sheet: TourSheet; describedBy: string }) {
  const all = useStore((state) => stops.every(({ id }) => state.shows.includes(id)));

  function toggle({ currentTarget }: MouseEvent) {
    const on = !all;
    const before = store.getState();
    const changing = stops.map(({ id }) => id).filter((id) => before.shows.includes(id) !== on);
    flushSync(() => store.setMany(changing, on));
    cascade(currentTarget.closest(".sheet")?.querySelectorAll(".stamp") ?? []);
    const message = (on ? text.quiet.tourStamped : text.quiet.tourRemoved)(tour.title);
    tellChange(message, before, () => store.setMany(changing, !on));
  }

  return (
    <button type="button" className="text-button select-all" aria-describedby={describedBy} onClick={toggle}>
      {all ? text.picker.unselectAll : text.picker.selectAll}
    </button>
  );
}
