import { memo } from "react";
import type { Show, Tour } from "../../../shared/types.ts";
import { formatDateLong } from "../../lib/format.ts";
import { listedItem, toggleShow } from "../shows.ts";
import { StampFace } from "../StampFace.tsx";
import { Clauses } from "./Clauses.tsx";
import { actsLine } from "./phrases.ts";
import { useStamp } from "./useStamp.ts";

/** A show that stands by itself, told by its name and by who else played. The whole row is the button. */
export const Single = memo(function Single({ show, tour }: { show: Show; tour: Tour }) {
  const { id, title, city, date, venue, category } = show;
  const { on, fresh } = useStamp(id);
  const acts = actsLine(show.with ?? [], category);
  return (
    <button
      type="button"
      className="single"
      aria-pressed={on}
      title={formatDateLong(date)}
      data-fresh={fresh}
      onClick={() => toggleShow(id)}
    >
      <span className="stamp">
        <StampFace item={listedItem(id)} title={city} on={on} />
      </span>{" "}
      <span className="single-words">
        <span className="tour-title">
          <Clauses>{title ?? tour.title}</Clauses>
        </span>{" "}
        <span className="venue">
          <Clauses>{venue}</Clauses>
        </span>{" "}
        {acts && (
          <span>
            <Clauses>{acts}</Clauses>
          </span>
        )}
      </span>
    </button>
  );
});
