import { memo, useId } from "react";
import type { Show } from "../../../shared/types.ts";
import { formatDate } from "../../lib/format.ts";
import { store } from "../../state/index.ts";
import { text } from "../../text.ts";
import { Icon } from "../icons.tsx";
import { listedItem, showName, toggleShow } from "../shows.ts";
import { useStore } from "../useStore.ts";
import { Clauses } from "./Clauses.tsx";

interface FestivalsProps {
  year: number;
  festivals: readonly Show[];
  /** Search results are always in view; otherwise a year stays folded until it is opened. */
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
      <ul id={list} hidden={!open}>
        {open && festivals.map((show) => <Row key={show.id} show={show} />)}
      </ul>
    </section>
  );
});

const Row = memo(function Row({ show }: { show: Show }) {
  const on = useStore((state) => state.shows.includes(show.id));
  return (
    <li>
      <button type="button" className="row" aria-pressed={on} title={show.venue} onClick={() => toggleShow(show.id)}>
        <span className="row-mark">{on && <Icon name="check" />}</span>
        <span className="row-date">{formatDate(show.date)}</span>
        <span className="row-name">
          <Clauses>{showName(listedItem(show.id))}</Clauses>
        </span>
        <span className="row-city">{show.city}</span>
      </button>
    </li>
  );
});
