import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { serifWidth } from "../../art/fonts.ts";
import { text } from "../../text.ts";
import { Clauses } from "../picker/Clauses.tsx";
import { fullName } from "../shows.ts";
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

/** The width of the longest word that cannot be divided, in ems. */
const longestWord = (name: string): number =>
  Math.max(1, ...(name.match(/[\p{Script=Latin}\p{N}]+/gu) ?? []).map((word) => serifWidth(word)));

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
      <div className="chooser-head">
        <p id="chooser-label">{text.image.chooser}</p>
        {notice}
      </div>
      <div ref={row} className="chooser-row">
        {[...selected].reverse().map((item) => {
          const on = items.includes(item);
          const name = fullName(item);
          return (
            <button
              key={item.id}
              type="button"
              className="stamp"
              aria-pressed={on}
              style={{ "--word": longestWord(name) } as CSSProperties}
              onClick={() => change(() => (on ? leaveOut(item) : putOn(item, options)))}
            >
              <StampFace item={item} title={<Clauses>{name}</Clauses>} on={on} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
