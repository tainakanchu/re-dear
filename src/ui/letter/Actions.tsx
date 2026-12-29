import type { ReactNode } from "react";
import type { SaveResult, ShareResult } from "../../share/image.ts";
import { text } from "../../text.ts";
import { useValue } from "../value.ts";
import { captionOf, copyCaption, letter, save, share, type Letter } from "./letter.ts";

const { image } = text;

const shareNotes: Partial<Record<ShareResult, string>> = {
  "save-first": image.saveFirst,
  "open-on-phone": image.openOnPhone,
  failed: image.shareFailed,
};

const saveNotes: Partial<Record<SaveResult, string>> = {
  saved: image.saved,
  download: image.downloadStarted,
  failed: image.saveFailed,
};

function shareLine({ missing, failed, slow, shared }: Letter): string {
  if (missing === "stamp") return image.empty;
  if (missing === "photo") return image.photoNeeded;
  if (failed) return image.renderFailed;
  if (slow) return image.rendering;
  return (shared && shareNotes[shared]) ?? image.shareWhere;
}

function copyLine({ saved, copied }: Letter): string | undefined {
  if (copied) return copied === "copied" ? image.copied : image.copyFailed;
  return (saved && saveNotes[saved]) ?? undefined;
}

/** `notice` stands right above the share button, which it must never cover. */
export function Actions({ notice }: { notice?: ReactNode }) {
  const current = useValue(letter);
  const { options, missing, png, slow, copied } = current;
  // A moment of waiting is not worth a flicker on every tap.
  const waiting = slow || missing !== null;
  return (
    <div className="actions">
      <div className="share">
        {notice}
        <button
          type="button"
          className="button"
          aria-disabled={!png}
          data-waiting={waiting}
          onClick={() => void share()}
        >
          {image.share}
        </button>
        <p role="status">{shareLine(current)}</p>
      </div>
      <div className="more">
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
        <p role="status">{copyLine(current)}</p>
        {copied === "failed" && (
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
