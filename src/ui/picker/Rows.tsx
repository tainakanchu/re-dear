import { memo, useId, type CSSProperties } from "react";
import type { Show } from "../../../shared/types.ts";
import { formatDate } from "../../lib/format.ts";
import type { RowGroup } from "../../lib/picker.ts";
import { store } from "../../state/index.ts";
import { text } from "../../text.ts";
import { Icon } from "../icons.tsx";
import { Laid } from "../Laid.tsx";
import { listedItem, schoolOf, showName, toggleShow } from "../shows.ts";
import { useStore } from "../useStore.ts";
import { Clauses } from "./Clauses.tsx";
import { Fold } from "./Fold.tsx";

/** What the line above them says, and where it is remembered in which years they are unfolded. */
const LINES = {
  festival: { heading: text.picker.festivals, years: "openFestivals" },
  campus: { heading: text.picker.campus, years: "openCampus" },
} as const;

interface RowsProps {
  year: number;
  group: RowGroup;
}

/** The festivals or the campus shows of a year. */
export const Rows = memo(function Rows({ year, group: { category, shows, alwaysOpen } }: RowsProps) {
  const { heading, years } = LINES[category];
  const opened = useStore((state) => state[years].includes(year));
  const list = useId();
  const open = alwaysOpen || opened;
  // People know a festival by its name, and a campus show by the school.
  const names = new Set(shows.map((show) => schoolOf(show) ?? showName(listedItem(show.id))));
  return (
    <section className="rows" data-folds={!alwaysOpen}>
      <h4>
        {alwaysOpen ? (
          heading
        ) : (
          <button
            type="button"
            className="fold"
            aria-expanded={open}
            aria-controls={list}
            onClick={() => store.toggleYear(years, year)}
          >
            {heading}
            <span className="fold-names">{[...names].join("、")}</span>
            <Icon name="down" />
          </button>
        )}
      </h4>
      {/* Search results do not unfold, they are there at once. */}
      <Fold key={String(alwaysOpen)} id={list} open={open}>
        <ul>
          {shows.map((show, i) => (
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
      <span className="row-where">{schoolOf(show) ?? show.city}</span>
    </button>
  );
});
