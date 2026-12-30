import { useRef } from "react";
import { flushSync } from "react-dom";
import { OWN_MOTIFS, type OwnShow } from "../../../shared/types.ts";
import { SceneSvg } from "../../art/SceneSvg.tsx";
import { formatDate } from "../../lib/format.ts";
import type { OwnShowInput } from "../../lib/own.ts";
import { store } from "../../state/index.ts";
import { text } from "../../text.ts";
import { reveal } from "../motion.ts";
import { takeOff, tellChange } from "../shows.ts";
import { stampPicture } from "../stampPicture.ts";
import { createValue, useValue } from "../value.ts";
import { OwnForm } from "./OwnForm.tsx";

/** What the form is open for: a new show, with a name to begin with, or the show with this id. */
export type OwnFormState = { title: string } | { id: string } | null;

interface OwnShowsProps {
  own: readonly OwnShow[];
  form: OwnFormState;
  onForm: (form: OwnFormState) => void;
  /** Told the id of a show that has just been added or changed. */
  onSaved: (id: string) => void;
}

/** Kept for the next show: people often add several of the same year. */
const lastYear = createValue("");

/** Shows the list does not have, added by the visitor. */
export function OwnShows({ own, form, onForm, onSaved }: OwnShowsProps) {
  const year = useValue(lastYear);
  const section = useRef<HTMLElement>(null);

  /** Closes the form. The page may get a good deal shorter, and the show or the prompt in its place comes into sight. */
  function close(id?: string) {
    flushSync(() => onForm(null));
    const { current } = section;
    // The form goes away with the focus in it.
    current?.focus({ preventScroll: true });
    const stamp = id && current?.querySelector(`[data-stamp="${CSS.escape(id)}"]`);
    const instead = stamp ? stamp.closest(".own-show") : current?.querySelector(".own-prompt");
    if (instead) reveal(instead);
  }

  function add(input: OwnShowInput) {
    const before = store.getState();
    const id = store.addOwn(input);
    if (!id) return;
    lastYear.set(input.date.slice(0, 4));
    onSaved(id);
    close(id);
    tellChange(text.quiet.stamped(input.title, formatDate(input.date)), before, () => store.remove(id));
  }

  return (
    <section ref={section} className="own" tabIndex={-1} aria-label={text.own.listHeading}>
      {own.length > 0 && (
        <>
          <h3>{text.own.listHeading}</h3>
          <ul>
            {own.map((show) => (
              <li key={show.id}>
                {form && "id" in form && form.id === show.id ? (
                  <OwnForm
                    heading={text.own.editHeading}
                    submitLabel={text.own.save}
                    start={show}
                    onCancel={() => close(show.id)}
                    onSubmit={(input) => {
                      store.editOwn(show.id, input);
                      onSaved(show.id);
                      close(show.id);
                    }}
                  />
                ) : (
                  <Row show={show} onEdit={() => onForm({ id: show.id })} />
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {form && "title" in form ? (
        <OwnForm
          key={form.title}
          heading={text.own.addHeading}
          submitLabel={text.own.add}
          start={{ date: year, title: form.title, city: "", motif: OWN_MOTIFS[0] }}
          onCancel={() => close()}
          onSubmit={add}
        />
      ) : (
        <button type="button" className="own-prompt" onClick={() => onForm({ title: "" })}>
          {text.own.prompt}
        </button>
      )}
      <p className="hint">{text.own.storedHere}</p>
    </section>
  );
}

function Row({ show: { id, date, title, city, motif }, onEdit }: { show: OwnShow; onEdit: () => void }) {
  return (
    <div className="own-show">
      <span className="own-stamp" data-stamp={id}>
        <SceneSvg scene={stampPicture(motif)} />
      </span>
      <p>
        <strong>{title}</strong>
        <span>{[formatDate(date), city].filter(Boolean).join(" ")}</span>
      </p>
      <button type="button" className="text-button" onClick={onEdit}>
        {text.own.edit}
      </button>
      <button type="button" className="text-button" onClick={() => takeOff({ id, date, city, name: title, motif })}>
        {text.own.remove}
      </button>
    </div>
  );
}
