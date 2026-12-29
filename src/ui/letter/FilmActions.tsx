import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { isAppleMobile } from "../../share/image.ts";
import { text } from "../../text.ts";
import { Clauses } from "../picker/Clauses.tsx";
import { useValue } from "../value.ts";
import { dropFilm, filmable, filming, isMeant, leaveFilm, saveFilm, startFilm, type Filming } from "./film.ts";
import { letter } from "./letter.ts";

const { film } = text;

/** About the film that the large button sends. */
function sendLine(current: Filming): string | undefined {
  if (current.stage !== "ready") return undefined;
  const { shared, saved } = current;
  if (shared && shared !== "shared" && shared !== "cancelled") return film.shareFailed;
  if (saved === "download") return isAppleMobile() ? film.downloadStartedApple : film.downloadStarted;
  return saved === "failed" ? film.saveFailed : film.noSound;
}

/** About the making of one. */
function makeLine(current: Filming): string {
  if (current.stage === "making") return film.making;
  return current.stage === "none" && current.failed ? film.failed : "";
}

/** The way to a film of the letter and back, where the browser can write one; `large` is the button that sends it. */
export function FilmActions({ large }: { large: RefObject<HTMLButtonElement | null> }) {
  const able = useValue(filmable);
  const current = useValue(filming);
  const { options, missing } = useValue(letter);
  const first = useRef<HTMLButtonElement>(null);
  const { stage } = current;
  useEffect(() => leaveFilm, []);
  useLayoutEffect(() => {
    // There is nothing left to call off, and the next step is to send it.
    if (stage === "ready" && first.current?.matches(":focus")) large.current?.focus({ preventScroll: true });
  }, [stage, large]);

  if (!able || options.design !== "stamps" || missing) return null;

  function goBack() {
    dropFilm();
    first.current?.focus({ preventScroll: true });
  }
  const back = { label: film.back, act: goBack };
  const buttons = {
    none: [{ label: film.make, act: startFilm }],
    making: [{ label: text.common.cancel, act: dropFilm }],
    // Where it can only be saved, the large button does that.
    ready: stage === "ready" && current.shareable ? [{ label: film.save, act: saveFilm }, back] : [back],
  }[stage];

  return (
    <>
      <p role="status">{sendLine(current)}</p>
      <div className="film" data-stage={stage}>
        {/* The first one stays the same from step to step, and so does the focus. */}
        {buttons.map(({ label, act }, i) => (
          <button
            key={i}
            ref={i === 0 ? first : undefined}
            type="button"
            className="text-button"
            onClick={(event) => {
              if (isMeant("row", event)) void act();
            }}
          >
            {label}
          </button>
        ))}
        <p role="status">
          <Clauses>{makeLine(current)}</Clauses>
        </p>
      </div>
    </>
  );
}
