import { startTransition, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { schools, shows, tourById } from "../../../shared/data.ts";
import { OWN_MOTIFS } from "../../../shared/types.ts";
import { buildPicker, choose, DOORS, type Filters } from "../../lib/picker.ts";
import { createOwnShowMatcher } from "../../lib/search.ts";
import { store } from "../../state/index.ts";
import { text } from "../../text.ts";
import { Choice } from "../Choice.tsx";
import { Icon } from "../icons.tsx";
import { afterPaint, comeIn, reveal, settle } from "../motion.ts";
import { isMeantSince } from "../press.ts";
import { listedItem } from "../shows.ts";
import { motifOf, printPlaces } from "../stampPicture.ts";
import { useStore } from "../useStore.ts";
import { Fields } from "./Fields.tsx";
import { OwnShows, type OwnFormState } from "./OwnShows.tsx";
import { Tools } from "./Tools.tsx";
import { Tours } from "./Tours.tsx";
import { Year } from "./Year.tsx";
import { YearRail } from "./YearRail.tsx";

const sources = { shows, tourById, schools };
const doors = DOORS.map((value) => ({ value, label: text.picker.doors[value] }));
const { picker } = text;

const NOTHING: ReadonlySet<string> = new Set();

/** They fill the window, however large it is. */
const FIRST_YEARS = 3;

/** Every drawing an empty place can show. */
const motifs = new Set([...shows.map(({ id }) => motifOf(listedItem(id))), ...OWN_MOTIFS]);

interface PickerProps {
  /** There is room for the years beside the list. */
  wide: boolean;
}

export function Picker({ wide }: PickerProps) {
  const filters = useStore((state) => state.filters);
  const own = useStore((state) => state.own);
  /** What was on when "only selected" was turned on: a stamp taken off there keeps its place. */
  const [kept, setKept] = useState(NOTHING);
  /** Right after a change only the first years are there. */
  const [complete, setComplete] = useState(true);
  const [form, setForm] = useState<OwnFormState>(null);
  const section = useRef<HTMLElement>(null);
  const tools = useRef<HTMLDivElement>(null);
  const tours = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  /** Where in the window the list began before a search, to come back to: a keyboard may change what lies above it. */
  const place = useRef(0);
  const arrival = useRef<Animation>(null);
  /** The line of a fold that was pressed last, and when, in ms. */
  const folding = useRef<{ line: Element; at: number }>(null);

  const view = useMemo(() => buildPicker(sources, filters, kept, own), [filters, kept, own]);
  const { spanning, sections } = view;
  const rail = useMemo(() => {
    if (spanning) return [];
    const listed = sections.flatMap(({ years }) => years.flatMap(({ year }) => year ?? []));
    return listed.map((year) => ({ year, id: `${filters.door}-${year}` }));
  }, [sections, spanning, filters.door]);

  useEffect(() => {
    // First those of the shows that are on: whoever comes back may open the letter at once, to choose among them.
    const on = store.getState().shows.map((id) => motifOf(listedItem(id)));
    void printPlaces(new Set([...on, ...own.map(({ motif }) => motif), ...motifs]));
  }, []);

  function filter(patch: Partial<Filters>) {
    const top = list.current;
    if (!top) return;
    const next = choose(shows, filters, patch);
    const willSpan = next.query.trim() !== "" || next.onlySelected;
    const start = () => section.current?.getBoundingClientRect().top ?? 0;
    if (willSpan && !spanning) place.current = start();
    const edge = tools.current?.getBoundingClientRect().bottom ?? 0;
    // The start of the new list belongs under the tool row, not somewhere above it. On phones it always goes there when
    // something was chosen in a field or typed: the fields stay in sight, and a keyboard may cover half of the window.
    // The page moves before the change: older versions of Safari get lost when it becomes shorter than it is scrolled.
    const jump = !wide && (patch.query || patch.year || patch.city);
    const isAbove = top.getBoundingClientRect().top < parseFloat(getComputedStyle(top).scrollMarginTop);
    if (jump || isAbove) top.scrollIntoView();
    arrival.current?.cancel();
    // After a search the page goes back to where it was, which may be far down.
    relist(willSpan || spanning, () => {
      if (patch.onlySelected) setKept(new Set(store.getState().shows));
      store.setFilters(next);
    });
    if (willSpan) {
      // What is found is there at once. The fields above the tool row are gone, but the row stays under the finger.
      if (jump) top.scrollIntoView();
      else window.scrollBy(0, top.getBoundingClientRect().top - edge);
      return;
    }
    if (spanning) {
      window.scrollBy(0, start() - place.current);
      return;
    }
    arrive(DOORS.indexOf(next.door) - DOORS.indexOf(filters.door));
    // Unless the list is at the top by now, the first of what was asked for comes into sight, or the ways out if there
    // is nothing.
    const asked = !jump && (patch.tour || patch.year || patch.city);
    const first = asked && top.querySelector("[aria-pressed], .ways button");
    if (first) reveal(first);
  }

  /** Lists something else. Unless all of it is needed at once, the years that cannot be seen yet come a moment later. */
  function relist(whole: boolean, change: () => void) {
    flushSync(() => {
      setComplete(whole);
      change();
    });
    if (!whole) afterPaint(() => startTransition(() => setComplete(true)));
  }

  /** The new list comes from the side of its door. The tours only fade in, as a shift would make the page wider. */
  function arrive(side: number) {
    if (list.current) arrival.current = comeIn(list.current, side);
    if (tours.current && side !== 0) comeIn(tours.current, 0);
  }

  function jumpTo(year: string) {
    settle();
    flushSync(() => setComplete(true));
    document.getElementById(year)?.scrollIntoView();
    document.getElementById(`${year}-heading`)?.focus({ preventScroll: true });
  }

  function goAbroad() {
    filter({ door: "abroad" });
    section.current?.scrollIntoView();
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

  /** For the buttons at the end of a list that is empty or only has one tour. */
  function widen(patch: Partial<Filters>) {
    filter(patch);
    // The button is gone. The next key goes on from the first result, or from the button that is there instead.
    list.current?.querySelector<HTMLElement>("h3, .button")?.focus({ preventScroll: true });
  }

  /** What has been entered by hand is listed, even if it got another name than the one that was searched for. */
  function keepListed(id: string) {
    const saved = store.getState().own.find((show) => show.id === id);
    if (query && saved && !createOwnShowMatcher(query)(saved)) filter({ query: saved.title });
  }

  const { year, city } = filters;
  const query = filters.query.trim();
  const nothing = spanning && view.matches === 0;
  /** There is something in the year and something in the city, but nothing in both. */
  const conflict = !spanning && sections.length === 0 && year !== null && city !== null;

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
      </header>

      {!spanning && <Fields filters={filters} onFilter={filter} />}
      <Tools ref={tools} filters={filters} onFilter={filter} />
      {!spanning && <Tours key={filters.door} ref={tours} filters={filters} onFilter={filter} />}
      {wide && rail.length > 1 && (
        <YearRail key={rail.map(({ id }) => id).join()} years={rail} complete={complete} onJump={jumpTo} />
      )}

      <div ref={list} className="list" onClickCapture={aim}>
        {sections.map(({ door, years }) => (
          <div key={door}>
            {spanning && <p className="door-label">{picker.doors[door]}</p>}
            {(complete ? years : years.slice(0, FIRST_YEARS)).map((group) => (
              <Year key={group.year} id={`${door}-${group.year ?? "tour"}`} group={group} />
            ))}
          </div>
        ))}
        <p className="nothing" role="status">
          {nothing ? (query ? picker.noResults : text.image.empty) : conflict && picker.noShows(year, city)}
        </p>
        {nothing && query && !form && (
          <button
            // Two buttons, not one that changes: a double tap on the first must not press the second.
            key={String(filters.onlySelected)}
            type="button"
            className="button button-plain"
            onClick={() => (filters.onlySelected ? widen({ onlySelected: false }) : setForm({ title: query }))}
          >
            {filters.onlySelected ? picker.searchAll : picker.addFromSearch}
          </button>
        )}
        {conflict && (
          <div className="ways">
            <button type="button" className="button button-plain" onClick={() => widen({ year: null })}>
              {picker.showAllYears}
            </button>
            <button type="button" className="button button-plain" onClick={() => widen({ city: null })}>
              {picker.showAllCities}
            </button>
          </div>
        )}
        {filters.tour !== null && !spanning && (
          <button type="button" className="button button-plain" onClick={() => widen({ tour: null })}>
            {picker.showAll}
          </button>
        )}
        {filters.door === "tw" && !spanning && (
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
