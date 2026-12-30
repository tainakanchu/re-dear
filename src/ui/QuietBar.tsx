import { useRef, useState } from "react";
import type { Undo } from "../state/index.ts";
import { text } from "../text.ts";
import { isMeantSince } from "./press.ts";
import { hush, notice, type Spot } from "./quiet.ts";
import { useStay } from "./useStay.ts";
import { useValue } from "./value.ts";

interface QuietBarProps {
  /** Only says what was done there; without them, everything. */
  spots?: readonly Spot[];
  /** Runs what changes the page around it. */
  change?: (undo: Undo) => void;
}

/** Always on the page, if only out of sight, because screen readers announce changes only in what is there. */
export function QuietBar({ spots, change = (undo) => undo() }: QuietBarProps) {
  const latest = useValue(notice);
  const current = latest && (spots?.includes(latest.spot) ?? true) ? latest : null;
  const bar = useRef<HTMLDivElement>(null);
  const { here } = useStay(current !== null, bar);
  const [last, setLast] = useState(current);
  if (current && current !== last) setLast(current);
  // While it slides away it can still be read, and a tap still counts.
  const said = here ? last : null;
  const undo = said?.undo;
  return (
    <div ref={bar} className="quiet" data-away={current === null}>
      <p role="status">{said?.message}</p>
      {undo && (
        <button
          type="button"
          onClick={(event) => {
            // It may have come to where a finger was on its way to the next stamp.
            if (!isMeantSince(said.since, event)) return;
            change(undo);
            hush();
          }}
        >
          {text.quiet.undo}
        </button>
      )}
    </div>
  );
}
