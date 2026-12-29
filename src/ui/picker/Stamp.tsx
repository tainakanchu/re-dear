import { memo } from "react";
import type { Show } from "../../../shared/types.ts";
import { formatDateLong } from "../../lib/format.ts";
import { listedItem, toggleShow } from "../shows.ts";
import { StampFace } from "../StampFace.tsx";
import { useStamp } from "./useStamp.ts";

/** One show of a tour. */
export const Stamp = memo(function Stamp({ show: { id, city, date, venue } }: { show: Show }) {
  const { on, fresh } = useStamp(id);
  return (
    <button
      type="button"
      className="stamp"
      aria-pressed={on}
      title={`${formatDateLong(date)} ${venue}`}
      data-fresh={fresh}
      onClick={() => toggleShow(id)}
    >
      <StampFace item={listedItem(id)} title={city} on={on} />
    </button>
  );
});
