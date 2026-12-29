import { useLayoutEffect, useRef } from "react";
import { text } from "../../text.ts";
import { QuietBar } from "../QuietBar.tsx";
import { ImagePanel } from "./ImagePanel.tsx";

/** The image panel over the whole screen, for as long as it is mounted. */
export function LetterDialog({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    close.current?.focus();
    // Closing it, rather than only removing it, gives the focus back to where it was.
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="letter-dialog"
      aria-labelledby="letter-heading"
      onClose={() => {
        // The event comes late: by now the sheet may have been opened again.
        if (!dialog.current?.open) onClose();
      }}
    >
      <div className="letter-dialog-paper">
        <header>
          <h2 id="letter-heading">{text.image.heading}</h2>
          <button ref={close} type="button" className="text-button" onClick={onClose}>
            {text.common.close}
          </button>
        </header>
        <ImagePanel notice={<QuietBar />} />
      </div>
    </dialog>
  );
}
