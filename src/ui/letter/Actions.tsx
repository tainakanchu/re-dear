import { useRef, type ReactNode } from "react";
import { canShareImage, isAppleMobile, isInsideApp, isPhone, type SaveResult, type ShareResult } from "../../share/image.ts";
import { text } from "../../text.ts";
import { afterPaint } from "../motion.ts";
import { useValue } from "../value.ts";
import { filming, isMeant, saveFilm, shareFilm } from "./film.ts";
import { FilmActions } from "./FilmActions.tsx";
import { captionOf, copyCaption, letter, save, share, type Letter } from "./letter.ts";

const { image } = text;

const saveFirst = isInsideApp() ? image.insideApp : image.saveFirst;

const shareNotes: Partial<Record<ShareResult, string>> = {
  "save-first": saveFirst,
  "open-on-phone": image.openOnPhone,
  failed: image.shareFailed,
};

/** What the button is good for in this browser, before anybody has pressed it. */
const promise = !isPhone() ? image.openOnPhone : canShareImage() ? image.shareWhere : saveFirst;

/** Where a picture ends up on a phone, or how else to keep it. */
const downloadNote = isInsideApp()
  ? image.downloadStartedInApp
  : isAppleMobile()
    ? image.downloadStartedApple
    : isPhone()
      ? image.downloadStartedOnPhone
      : undefined;
const saveNotes: Partial<Record<SaveResult, string>> = { download: downloadNote, failed: image.saveFailed };

function shareLine({ missing, failed, slow, shared }: Letter): string {
  if (missing === "stamp") return image.empty;
  if (missing === "photo") return image.photoNeeded;
  if (failed) return image.renderFailed;
  if (slow) return image.rendering;
  return (shared && shareNotes[shared]) ?? promise;
}

function saveLine({ saved, copyFailed }: Letter): string | undefined {
  if (copyFailed) return image.copyFailed;
  return (saved && saveNotes[saved]) ?? undefined;
}

/** `notice` stands right above the share button, which it must never cover. */
export function Actions({ notice }: { notice?: ReactNode }) {
  const current = useValue(letter);
  const { options, missing, png, slow, copyFailed } = current;
  const lines = useRef<HTMLDivElement>(null);
  const more = useRef<HTMLDivElement>(null);
  async function sharePicture() {
    const result = await share();
    // "Save the picture first" must not leave the save button below the edge of the sheet.
    if (result && shareNotes[result]) afterPaint(() => more.current?.scrollIntoView({ block: "nearest" }));
  }
  // A moment of waiting is not worth a flicker on every tap.
  const waiting = slow || missing !== null;
  const large = useRef<HTMLButtonElement>(null);
  // The large button sends what is seen: the letter, or its film as soon as that plays.
  const shown = useValue(filming);
  const film = shown.stage === "ready" ? shown : null;
  const [label, send] = !film
    ? ([image.share, sharePicture] as const)
    : film.shareable
      ? ([text.film.share, shareFilm] as const)
      : ([text.film.save, saveFilm] as const);
  return (
    <div className="actions">
      <div className="share">
        {notice}
        <button
          ref={large}
          type="button"
          className="button"
          aria-disabled={!film && !png}
          data-waiting={!film && waiting}
          onClick={(event) => {
            if (!isMeant("large", event)) return;
            void send();
            // Why nothing happens stands below the button, perhaps out of sight.
            if (!film && !png) lines.current?.scrollIntoView({ block: "nearest" });
          }}
        >
          {label}
        </button>
      </div>
      <div className="share-lines" ref={lines}>
        <p role="status">{shareLine(current)}</p>
        <FilmActions large={large} />
      </div>
      <div className="more" ref={more}>
        <button
          type="button"
          className="text-button"
          aria-disabled={!png}
          data-waiting={waiting}
          onClick={() => void save()}
        >
          {image.save}
        </button>
        <button
          type="button"
          className="text-button"
          aria-disabled={missing === "stamp"}
          data-waiting={missing === "stamp"}
          onClick={() => void copyCaption()}
        >
          {image.copyCaption}
        </button>
        <p role="status">{saveLine(current)}</p>
        {copyFailed && (
          <textarea
            readOnly
            rows={6}
            aria-label={image.copyCaption}
            value={captionOf(options)}
            onFocus={(event) => event.target.select()}
          />
        )}
      </div>
    </div>
  );
}
