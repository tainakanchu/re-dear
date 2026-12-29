import { text } from "../../text.ts";
import { hush, say } from "../quiet.ts";
import { useValue } from "../value.ts";
import { dropFilm } from "./film.ts";
import { letter, share } from "./letter.ts";
import { LetterDialog } from "./LetterDialog.tsx";
import { Preview } from "./Preview.tsx";
import { useSheet } from "./useSheet.ts";

/** On phones: the letter in small, always in reach. */
export function BottomBar() {
  const { options, missing, png, slow, failed } = useValue(letter);
  const sheet = useSheet();

  // Before the first stamp there is no letter to keep in reach.
  if (missing === "stamp" && !sheet.open) return null;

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
    <div className="bar">
      <button type="button" className="bar-letter" id="letter" onClick={open}>
        <Preview options={options} label={text.image.previewAlt} />
        <span>{text.image.open}</span>
      </button>
      <button
        type="button"
        className="button"
        // Without a photo or after a failure the tap still leads somewhere: to the sheet.
        aria-disabled={!png && !missing && !failed}
        data-waiting={slow || missing !== null}
        onClick={() => void send()}
      >
        {text.image.share}
      </button>
      {sheet.open && <LetterDialog onClose={sheet.hide} />}
    </div>
  );
}
