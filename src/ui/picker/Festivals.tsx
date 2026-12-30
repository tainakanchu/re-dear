import { memo, useId, type CSSProperties } from "react";
import type { Show } from "../../../shared/types.ts";
import { formatDate } from "../../lib/format.ts";
import { store } from "../../state/index.ts";
import { text } from "../../text.ts";
import { Icon } from "../icons.tsx";
import { Laid } from "../Laid.tsx";
import { listedItem, showName, toggleShow } from "../shows.ts";
import { useStore } from "../useStore.ts";
import { Clauses } from "./Clauses.tsx";
import { Fold } from "./Fold.tsx";

interface FestivalsProps {
  year: number;
  festivals: readonly Show[];
  /** They cannot be folded away; otherwise they are until somebody unfolds them. */
  alwaysOpen: boolean;
}

export const Festivals = memo(function Festivals({ year, festivals, alwaysOpen }: FestivalsProps) {
  const opened = useStore((state) => state.openFestivals.includes(year));
  const list = useId();
  const open = alwaysOpen || opened;
  const names = new Set(festivals.map(({ id }) => showName(listedItem(id))));
  return (
    <section className="festivals">
      <h4>
        {alwaysOpen ? (
          text.picker.festivals
        ) : (
          <button
            type="button"
            className="fold"
            aria-expanded={open}
            aria-controls={list}
            onClick={() => store.toggleFestivalYear(year)}
          >
            {text.picker.festivals}
            <span className="fold-names">{[...names].join("、")}</span>
            <Icon name="down" />
          </button>
        )}
      </h4>
      {/* Search results do not unfold, they are there at once. */}
      <Fold key={String(alwaysOpen)} id={list} open={open}>
        <ul>
          {festivals.map((show, i) => (
            <li key={show.id} style={{ "--nth": i } as CSSProperties}>
              <Row show={show} />
            </li>
          ))}
        </ul>
      </Fold>
    </section>
  );
});

const Row = memo(function Row({ show }: { show: Show }) {
  const on = useStore((state) => state.shows.includes(show.id));
  return (
    <button
      type="button"
      className="row"
      aria-pressed={on}
      title={show.venue}
      onClick={({ currentTarget }) => toggleShow(show.id, currentTarget)}
    >
      <span className="row-place" data-stamp={show.id}>
        <Laid on={on} className="row-mark">
          <Icon name="check" />
        </Laid>
      </span>
      <span className="row-date">{formatDate(show.date)}</span>
      <span className="row-name">
        <Clauses>{showName(listedItem(show.id))}</Clauses>
      </span>
      <span className="row-city">{show.city}</span>
    </button>
  );
});
