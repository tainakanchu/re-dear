import { startTransition, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { albumById, schools, shows, tourById } from "../../../shared/data.ts";
import { OWN_MOTIFS } from "../../../shared/types.ts";
import { buildPicker, DOORS, type Filters } from "../../lib/picker.ts";
import { createOwnShowMatcher } from "../../lib/search.ts";
import { store } from "../../state/index.ts";
import { text } from "../../text.ts";
import { Choice } from "../Choice.tsx";
import { Icon } from "../icons.tsx";
import { afterPaint, comeIn, settle } from "../motion.ts";
import { isMeantSince } from "../press.ts";
import { listedItem } from "../shows.ts";
import { motifOf, printPlaces } from "../stampPicture.ts";
import { useStore } from "../useStore.ts";
import { Fold } from "./Fold.tsx";
import { OwnShows, type OwnFormState } from "./OwnShows.tsx";
import { StartLine } from "./StartLine.tsx";
import { Tools } from "./Tools.tsx";
import { Year } from "./Year.tsx";
import { YearRail } from "./YearRail.tsx";

const sources = { shows, albumById, tourById, schools };
const doors = DOORS.map((value) => ({ value, label: text.picker.doors[value] }));
const { picker } = text;

const NOTHING: ReadonlySet<string> = new Set();

/** They fill the window, however large it is. */
const FIRST_YEARS = 3;

/** Every drawing an empty place can show. */
const motifs = new Set([...shows.map(({ id }) => motifOf(listedItem(id))), ...OWN_MOTIFS]);

export function Picker() {
  const filters = useStore((state) => state.filters);
  const era = useStore((state) => state.era);
  const own = useStore((state) => state.own);
  /** What was on when "only selected" was turned on: a stamp taken off there keeps its place. */
  const [kept, setKept] = useState(NOTHING);
  const [unfolded, setUnfolded] = useState(false);
  /** Right after a change only the first years are there. */
  const [complete, setComplete] = useState(true);
  const [form, setForm] = useState<OwnFormState>(null);
  const section = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  /** Where the page was before a search, to come back to. */
  const place = useRef(0);
  const arrival = useRef<Animation>(null);
  /** The line of a fold that was pressed last, and when, in ms. */
  const folding = useRef<{ line: Element; at: number }>(null);

  const view = useMemo(() => buildPicker(sources, filters, kept, era, own), [filters, kept, era, own]);
  const { spanning, sections } = view;
  /** The years before the chosen album. */
  const earlier = useMemo(() => {
    if (view.earlier === 0) return [];
    const [all] = buildPicker(sources, filters, kept, null).sections;
    const first = sections[0]?.years[0]?.year ?? Infinity;
    return all?.years.filter(({ year }) => year < first) ?? [];
  }, [view, sections, filters, kept]);
  const rail = useMemo(() => {
    if (spanning) return [];
    const listed = sections.flatMap(({ years }) => years);
    return [...(unfolded ? earlier : []), ...listed].map(({ year }) => ({ year, id: `${filters.door}-${year}` }));
  }, [sections, spanning, unfolded, earlier, filters.door]);

  useEffect(() => {
    // First those of the shows that are on: whoever comes back may open the letter at once, to choose among them.
    const on = store.getState().shows.map((id) => motifOf(listedItem(id)));
    void printPlaces(new Set([...on, ...own.map(({ motif }) => motif), ...motifs]));
  }, []);

  function filter(patch: Partial<Filters>) {
    const next = { ...filters, ...patch };
    const willSpan = next.query.trim() !== "" || next.onlySelected;
    if (willSpan && !spanning) place.current = window.scrollY;
    arrival.current?.cancel();
    // After a search the page goes back to where it was, which may be far down.
    relist(willSpan || spanning, () => {
      if (patch.onlySelected) setKept(new Set(store.getState().shows));
      store.setFilters(patch);
    });
    if (spanning && !willSpan) {
      window.scrollTo(0, place.current);
      return;
    }
    // The start of the new list belongs under the tool row, not somewhere above it.
    const top = list.current;
    if (top && top.getBoundingClientRect().top < parseFloat(getComputedStyle(top).scrollMarginTop)) top.scrollIntoView();
    // What is found while typing is there at once.
    if (willSpan) return;
    arrive(next.door === filters.door ? 0 : DOORS.indexOf(next.door) - DOORS.indexOf(filters.door));
  }

  /** Lists something else. Unless all of it is needed at once, the years that cannot be seen yet come a moment later. */
  function relist(whole: boolean, change: () => void) {
    flushSync(() => {
      setComplete(whole);
      change();
    });
    if (!whole) afterPaint(() => startTransition(() => setComplete(true)));
  }

  /** The new list comes from the side of its door. */
  function arrive(side: number) {
    if (list.current) arrival.current = comeIn(list.current, side);
  }

  function jumpTo(year: string) {
    settle();
    flushSync(() => setComplete(true));
    document.getElementById(year)?.scrollIntoView();
    document.getElementById(`${year}-heading`)?.focus({ preventScroll: true });
  }

  function startFrom(album: string | null) {
    settle();
    relist(false, () => {
      setUnfolded(false);
      store.setEra(album);
    });
    list.current?.scrollIntoView();
    arrive(0);
  }

  function goAbroad() {
    relist(false, () => store.setFilters({ door: "abroad" }));
    section.current?.scrollIntoView();
    arrive(1);
  }

  /** What comes after a fold is on the move when that opens or closes: a tap was aimed at what was there before. */
  function aim(event: MouseEvent) {
    const button = (event.target as Element).closest("button");
    if (!button) return;
    if (button.matches(".fold")) {
      folding.current = { line: button, at: event.timeStamp };
      return;
    }
    const last = folding.current;
    if (!last || event.detail === 0 || isMeantSince(last.at, event)) return;
    if (last.line.compareDocumentPosition(button) & Node.DOCUMENT_POSITION_FOLLOWING) event.stopPropagation();
  }

  function searchAll() {
    filter({ onlySelected: false });
    // The button is gone. The next key goes on from the first result, or from the button that is there instead.
    list.current?.querySelector<HTMLElement>("h3, .button")?.focus({ preventScroll: true });
  }

  /** What has been entered by hand is listed, even if it got another name than the one that was searched for. */
  function keepListed(id: string) {
    const saved = store.getState().own.find((show) => show.id === id);
    if (query && saved && !createOwnShowMatcher(query)(saved)) filter({ query: saved.title });
  }

  const inTaiwan = filters.door === "tw" && !spanning;
  const query = filters.query.trim();
  const nothing = view.matches === 0 && !(unfolded && earlier.length > 0);

  return (
    <section ref={section} className="picker" id="picker" aria-labelledby="picker-heading" data-spanning={spanning}>
      <header className="picker-head">
        <h2 id="picker-heading">{picker.heading}</h2>
        <p>{picker.invitation}</p>
        <Choice
          className="doors"
          label={picker.doorLabel}
          quietLabel
          sliding
          options={doors}
          value={filters.door}
          onChange={(door) => filter({ door })}
        />
        {/* A search does not wait for it to fold away. */}
        <Fold key={String(spanning)} open={inTaiwan}>
          <StartLine era={era} onChoose={startFrom} />
        </Fold>
      </header>

      <Tools filters={filters} spanning={spanning} onFilter={filter} />
      {rail.length > 1 && (
        <YearRail key={rail.map(({ id }) => id).join()} years={rail} complete={complete} onJump={jumpTo} />
      )}

      <div ref={list} className="list" onClickCapture={aim}>
        {earlier.length > 0 && (
          <>
            <button
              type="button"
              className="fold earlier"
              aria-expanded={unfolded}
              aria-controls="earlier"
              onClick={() => setUnfolded(!unfolded)}
            >
              {picker.earlier}
              <Icon name="down" />
            </button>
            <Fold key={era} id="earlier" open={unfolded}>
              {earlier.map((group) => (
                <Year key={group.year} id={`${filters.door}-${group.year}`} group={group} />
              ))}
            </Fold>
          </>
        )}
        {sections.map(({ door, years }) => (
          <div key={door}>
            {spanning && <p className="door-label">{picker.doors[door]}</p>}
            {(complete ? years : years.slice(0, FIRST_YEARS)).map((group) => (
              <Year key={group.year} id={`${door}-${group.year}`} group={group} />
            ))}
          </div>
        ))}
        <p className="nothing" role="status">
          {nothing && (query ? picker.noResults : text.image.empty)}
        </p>
        {nothing && query && !form && (
          <button
            // Two buttons, not one that changes: a double tap on the first must not press the second.
            key={String(filters.onlySelected)}
            type="button"
            className="button button-plain"
            onClick={filters.onlySelected ? searchAll : () => setForm({ title: query })}
          >
            {filters.onlySelected ? picker.searchAll : picker.addFromSearch}
          </button>
        )}
        {inTaiwan && (
          <button type="button" className="to-abroad" onClick={goAbroad}>
            {picker.toAbroad}
            <Icon name="right" />
          </button>
        )}
        {(!nothing || form) && <OwnShows own={view.own} form={form} onForm={setForm} onSaved={keepListed} />}
      </div>
    </section>
  );
}
