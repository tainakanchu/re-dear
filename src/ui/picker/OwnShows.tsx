import { useRef } from "react";
import { OWN_MOTIFS, type OwnShow } from "../../../shared/types.ts";
import { SceneSvg } from "../../art/SceneSvg.tsx";
import { formatDate } from "../../lib/format.ts";
import type { OwnShowInput } from "../../lib/own.ts";
import { store } from "../../state/index.ts";
import { text } from "../../text.ts";
import { say } from "../quiet.ts";
import { takeOff } from "../shows.ts";
import { stampPicture } from "../stampPicture.ts";
import { createValue, useValue } from "../value.ts";
import { OwnForm } from "./OwnForm.tsx";

/** What the form is open for: a new show, with a name to begin with, or the show with this id. */
export type OwnFormState = { title: string } | { id: string } | null;

interface OwnShowsProps {
  own: readonly OwnShow[];
  form: OwnFormState;
  onForm: (form: OwnFormState) => void;
}

/** Kept for the next show: people often add several of the same year. */
const lastYear = createValue("");

/** Shows the list does not have, added by the visitor. */
export function OwnShows({ own, form, onForm }: OwnShowsProps) {
  const year = useValue(lastYear);
  const section = useRef<HTMLElement>(null);

  function close() {
    onForm(null);
    // The form goes away with the focus in it.
    section.current?.focus({ preventScroll: true });
  }

  function add(input: OwnShowInput) {
    const id = store.addOwn(input);
    if (!id) return;
    lastYear.set(input.date.slice(0, 4));
    close();
    say(text.quiet.stamped(input.title, formatDate(input.date)), () => store.remove(id));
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
                    onCancel={close}
                    onSubmit={(input) => {
                      store.editOwn(show.id, input);
                      close();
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
          onCancel={close}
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
