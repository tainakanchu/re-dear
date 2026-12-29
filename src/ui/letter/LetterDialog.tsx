import { useLayoutEffect, useRef } from "react";
import { text } from "../../text.ts";
import { QuietBar } from "../QuietBar.tsx";
import { useStay } from "../useStay.ts";
import { ImagePanel } from "./ImagePanel.tsx";

interface LetterDialogProps {
  open: boolean;
  /** It goes without a movement. */
  atOnce: boolean;
  onClose: () => void;
}

/** The image panel on a sheet of paper over the whole screen. */
export function LetterDialog({ open, atOnce, onClose }: LetterDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const { here, fresh } = useStay(open, dialog);

  useLayoutEffect(() => {
    if (!open) return;
    const element = dialog.current;
    element?.showModal();
    close.current?.focus();
    // While the sheet is still on its way down, the page answers again and the focus is back where it was.
    return () => element?.close();
  }, [open]);

  if (!here) return null;
  return (
    <dialog
      ref={dialog}
      className="letter-dialog"
      aria-labelledby="letter-heading"
      inert={!open}
      data-fresh={fresh}
      data-away={!open}
      data-at-once={atOnce}
      onClose={() => {
        // The event comes late: by now the sheet may have been opened again.
        if (!dialog.current?.open) onClose();
      }}
    >
      <div className="letter-dialog-sheet">
        <div className="letter-dialog-paper">
          <header>
            <h2 id="letter-heading">{text.image.heading}</h2>
            <button ref={close} type="button" className="text-button" onClick={onClose}>
              {text.common.close}
            </button>
          </header>
          <ImagePanel notice={<QuietBar />} />
        </div>
      </div>
    </dialog>
  );
}
