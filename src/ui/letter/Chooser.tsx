import { useLayoutEffect, useRef, type ReactNode } from "react";
import { text } from "../../text.ts";
import { Clauses } from "../picker/Clauses.tsx";
import { showName } from "../shows.ts";
import { StampFace } from "../StampFace.tsx";
import { useValue } from "../value.ts";
import { leaveOut, putOn } from "./five.ts";
import { letter } from "./letter.ts";

interface ChooserProps {
  /** Runs what changes the page around the chooser. */
  change: (apply: () => void) => void;
  /** Stands above the shows and covers none. */
  notice: ReactNode;
}

/** All selected shows, the latest first, to choose the five for the letter. */
export function Chooser({ change, notice }: ChooserProps) {
  const { options } = useValue(letter);
  const { items, selected } = options;
  const row = useRef<HTMLDivElement>(null);

  // It begins where one that is on the letter lies beside one that is not. That tells at first sight what a tap does.
  useLayoutEffect(() => {
    const places = [...(row.current?.querySelectorAll<HTMLElement>(".stamp") ?? [])];
    const isOn = places.map((place) => place.getAttribute("aria-pressed"));
    const border = isOn.findIndex((on, i) => i > 0 && on !== isOn[i - 1]);
    const [first, start] = [places[0], places[border - 2]];
    if (row.current && first && start) row.current.scrollLeft = start.offsetLeft - first.offsetLeft;
  }, []);

  return (
    <div className="chooser" role="group" aria-labelledby="chooser-label">
      <p id="chooser-label">{text.image.chooser}</p>
      {notice}
      <div ref={row} className="chooser-row">
        {[...selected].reverse().map((item) => {
          const on = items.includes(item);
          return (
            <button
              key={item.id}
              type="button"
              className="stamp"
              aria-pressed={on}
              onClick={() => change(() => (on ? leaveOut(item) : putOn(item, options)))}
            >
              <StampFace item={item} title={<Clauses>{showName(item)}</Clauses>} on={on} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
