import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { albumById, shows, tourById } from "../../../shared/data.ts";
import { OWN_MOTIFS } from "../../../shared/types.ts";
import { buildPicker, DOORS, type Filters } from "../../lib/picker.ts";
import { store } from "../../state/index.ts";
import { text } from "../../text.ts";
import { Choice } from "../Choice.tsx";
import { Icon } from "../icons.tsx";
import { listedItem } from "../shows.ts";
import { motifOf, printPlaces } from "../stampPicture.ts";
import { useStore } from "../useStore.ts";
import { OwnShows, type OwnFormState } from "./OwnShows.tsx";
import { StartLine } from "./StartLine.tsx";
import { Tools } from "./Tools.tsx";
import { Year } from "./Year.tsx";
import { YearRail } from "./YearRail.tsx";

const sources = { shows, albumById, tourById };
const doors = DOORS.map((value) => ({ value, label: text.picker.doors[value] }));
const { picker } = text;

const NOTHING: ReadonlySet<string> = new Set();

/** Every drawing an empty place can show. */
const motifs = new Set([...shows.map(({ id }) => motifOf(listedItem(id))), ...OWN_MOTIFS]);

export function Picker() {
  const filters = useStore((state) => state.filters);
  const era = useStore((state) => state.era);
  const own = useStore((state) => state.own);
  /** What was on when "only selected" was turned on: a stamp taken off there keeps its place. */
  const [kept, setKept] = useState(NOTHING);
  const [unfolded, setUnfolded] = useState(false);
  const [form, setForm] = useState<OwnFormState>(null);
  const section = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  /** Where the page was before a search, to come back to. */
  const place = useRef(0);

  const view = useMemo(
    () => buildPicker(sources, filters, kept, unfolded ? null : era, own),
    [filters, kept, unfolded, era, own],
  );
  const { spanning, sections } = view;
  const rail = useMemo(
    () => (spanning ? [] : sections.flatMap(({ door, years }) => years.map(({ year }) => ({ year, id: `${door}-${year}` })))),
    [sections, spanning],
  );

  useEffect(() => {
    void printPlaces(motifs);
  }, []);

  function filter(patch: Partial<Filters>) {
    const next = { ...filters, ...patch };
    const willSpan = next.query.trim() !== "" || next.onlySelected;
    if (willSpan && !spanning) place.current = window.scrollY;
    flushSync(() => {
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
  }

  function startFrom(album: string | null) {
    flushSync(() => {
      setUnfolded(false);
      store.setEra(album);
    });
    list.current?.scrollIntoView();
  }

  function goAbroad() {
    flushSync(() => store.setFilters({ door: "abroad" }));
    section.current?.scrollIntoView();
  }

  const inTaiwan = filters.door === "tw" && !spanning;
  const query = filters.query.trim();
  const nothing = view.matches === 0;

  return (
    <section ref={section} className="picker" id="picker" aria-labelledby="picker-heading" data-spanning={spanning}>
      <header className="picker-head">
        <h2 id="picker-heading">{picker.heading}</h2>
        <p>{picker.invitation}</p>
        <Choice
          className="doors"
          label={picker.doorLabel}
          quietLabel
          options={doors}
          value={filters.door}
          onChange={(door) => filter({ door })}
        />
        {inTaiwan && <StartLine era={era} onChoose={startFrom} />}
      </header>

      <Tools filters={filters} spanning={spanning} onFilter={filter} />
      {rail.length > 1 && <YearRail years={rail} />}

      <div ref={list} className="list">
        {inTaiwan && (unfolded || view.earlier > 0) && (
          <button type="button" className="fold earlier" aria-expanded={unfolded} onClick={() => setUnfolded(!unfolded)}>
            {picker.earlier}
            <Icon name="down" />
          </button>
        )}
        {sections.map(({ door, years }) => (
          <div key={door}>
            {spanning && <p className="door-label">{picker.doors[door]}</p>}
            {years.map((group) => (
              <Year key={group.year} id={`${door}-${group.year}`} group={group} spanning={spanning} />
            ))}
          </div>
        ))}
        <p className="nothing" role="status">
          {nothing && (query ? picker.noResults : text.image.empty)}
        </p>
        {nothing && query && !form && (
          <button
            type="button"
            className="button button-plain"
            onClick={() => setForm({ title: query })}
          >
            {picker.addFromSearch}
          </button>
        )}
        {inTaiwan && (
          <button type="button" className="to-abroad" onClick={goAbroad}>
            {picker.toAbroad}
            <Icon name="right" />
          </button>
        )}
        {(!nothing || form) && <OwnShows own={view.own} form={form} onForm={setForm} />}
      </div>
    </section>
  );
}
