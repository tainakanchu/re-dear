import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { text } from "../../text.ts";
import { hush, say } from "../quiet.ts";
import { useStore } from "../useStore.ts";
import { useValue } from "../value.ts";
import { dropFilm } from "./film.ts";
import { isUnseen } from "./five.ts";
import { hidePage, letter, letterOnPage, sent, share } from "./letter.ts";
import { LetterDialog } from "./LetterDialog.tsx";
import { Preview } from "./Preview.tsx";
import type { Stage } from "./stage.ts";
import { useArrivals } from "./useArrivals.ts";
import { useSheet } from "./useSheet.ts";

/** On phones: the letter in small, always in reach. */
export function BottomBar() {
  const { options, missing, png, slow, failed } = useValue(letter);
  const sheet = useSheet();
  const seen = useStore((state) => state.seen);
  /** Nobody has seen yet which five would be sent. The button goes on saying so until the sheet lies over it. */
  const [unseen, setUnseen] = useState(false);
  if (!sheet.open && unseen !== isUnseen(options, seen)) setUnseen(!unseen);
  const bar = useRef<HTMLDivElement>(null);
  const small = useRef<HTMLSpanElement>(null);
  const stage = useRef<Stage>(null);
  const shown = useArrivals(useValue(letterOnPage).options, bar, small);

  useEffect(() => sent.subscribe(() => stage.current?.post()), []);

  useLayoutEffect(() => {
    if (!sheet.open) return;
    hidePage(true);
    return () => hidePage(false);
  }, [sheet.open]);

  useEffect(() => {
    if (png || failed) hush(text.image.rendering);
  }, [png, failed]);

  // Before the first stamp there is no letter to keep in reach.
  const away = missing === "stamp" && !sheet.open;

  function open() {
    hush();
    sheet.show();
  }

  async function send() {
    const result = await share();
    if (missing || failed || result === "save-first" || result === "open-on-phone" || result === "failed") {
      // The sheet has the picture and the words for what to do instead.
      dropFilm();
      open();
    } else if (!result) {
      say(text.image.rendering);
    }
  }

  return (
    <>
      <div ref={bar} className="bar" inert={away} data-away={away}>
        <button type="button" className="bar-letter" id="letter" onClick={open}>
          <span ref={small} className="bar-picture">
            <Preview options={shown} label={text.image.previewAlt} stage={stage} />
          </span>
          <span>{text.image.open}</span>
        </button>
        <button
          type="button"
          className="button"
          // Without a photo or after a failure the tap still leads somewhere: to the sheet.
          aria-disabled={!unseen && !png && !missing && !failed}
          data-waiting={!unseen && (slow || missing !== null)}
          onClick={unseen ? open : () => void send()}
        >
          {unseen ? text.image.pickFive : text.image.share}
        </button>
      </div>
      <LetterDialog open={sheet.open} atOnce={sheet.swiped} onClose={sheet.hide} />
    </>
  );
}
