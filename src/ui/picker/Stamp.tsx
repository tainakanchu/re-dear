import { memo } from "react";
import type { Show } from "../../../shared/types.ts";
import { formatDateLong } from "../../lib/format.ts";
import { listedItem, toggleShow } from "../shows.ts";
import { StampFace } from "../StampFace.tsx";
import { useStore } from "../useStore.ts";

/** One show of a tour. */
export const Stamp = memo(function Stamp({ show: { id, city, date, venue } }: { show: Show }) {
  const on = useStore((state) => state.shows.includes(id));
  return (
    <button
      type="button"
      className="stamp"
      aria-pressed={on}
      title={`${formatDateLong(date)} ${venue}`}
      onClick={({ currentTarget }) => toggleShow(id, currentTarget)}
    >
      <StampFace item={listedItem(id)} title={city} on={on} />
    </button>
  );
});
