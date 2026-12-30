import { useLayoutEffect, useMemo, useRef, type Ref } from "react";
import { shows, tourById } from "../../../shared/data.ts";
import { serifWidth } from "../../art/fonts.ts";
import { SceneSvg } from "../../art/SceneSvg.tsx";
import { twoLines } from "../../lib/phrases.ts";
import { doorTours, type Filters } from "../../lib/picker.ts";
import { text } from "../../text.ts";
import { glide } from "../motion.ts";
import { motifPicture } from "../stampPicture.ts";

interface ToursProps {
  ref: Ref<HTMLDivElement>;
  filters: Filters;
  onFilter: (filters: Partial<Filters>) => void;
}

/** A title longer than this, in ems, goes into two lines below its drawing. */
const ONE_LINE = 5.5;

const inLines = (title: string): string =>
  serifWidth(title) > ONE_LINE ? twoLines(title, serifWidth).join("\n") : title;

/**
 * Moves the row until a drawing that is cut off at its edge, or further away, is in sight: only the row, not the page.
 * It glides, as older versions of Chrome break off one smooth scroll when another one begins.
 */
function bringIntoSight(button: HTMLElement) {
  const row = button.parentElement;
  if (!row) return;
  const beside = parseFloat(getComputedStyle(button).scrollMarginRight);
  const left = button.offsetLeft - row.offsetLeft;
  const [least, most] = [left + button.offsetWidth + beside - row.clientWidth, left - beside];
  glide(row.children, () => {
    row.scrollLeft = Math.min(most, Math.max(least, row.scrollLeft));
  });
}

/** The headline tours, to look at one by itself. */
export function Tours({ ref, filters: { door, tour: chosen }, onFilter }: ToursProps) {
  const tours = useMemo(
    () => doorTours(shows, tourById, door).map(({ tour, years }) => ({ ...tour, title: inLines(tour.title), years })),
    [door],
  );
  const row = useRef<HTMLDivElement>(null);
  const chosenButton = () => row.current?.querySelector<HTMLElement>('[aria-pressed="true"]');

  useLayoutEffect(() => {
    const button = chosenButton();
    if (button) bringIntoSight(button);
  }, [chosen]);

  function showAll() {
    // This button goes; the next key goes on from the tour.
    chosenButton()?.focus({ preventScroll: true });
    onFilter({ tour: null });
  }

  return (
    <div ref={ref} className="tours" role="group" aria-labelledby="tours-heading">
      <h3 id="tours-heading">{text.picker.headlineShows}</h3>
      {chosen !== null && (
        <button type="button" className="text-button" onClick={showAll}>
          {text.picker.showAll}
        </button>
      )}
      <div ref={row} className="tour-row">
        {tours.map(({ id, title, motif, years }) => (
          <button
            key={id}
            type="button"
            className="tour"
            aria-pressed={id === chosen}
            onClick={() => onFilter({ tour: id === chosen ? null : id })}
            // Browsers leave the one with the focus cut off as long as a little of it can be seen.
            onKeyUp={({ key, currentTarget }) => key === "Tab" && bringIntoSight(currentTarget)}
          >
            <SceneSvg scene={motifPicture(motif)} overflow="hidden" />
            <strong>{title}</strong> <span>{years}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
