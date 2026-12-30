import { useState } from "react";
import { store } from "../state/index.ts";
import { MAKER_LINKS, OFFICIAL_SITE_URL, text } from "../text.ts";
import { setPhoto } from "./letter/letter.ts";
import { hush } from "./quiet.ts";

const { footer } = text;

export function Footer() {
  return (
    <footer className="footer">
      <p>{footer.unofficial}</p>
      <p>
        <a href={OFFICIAL_SITE_URL}>{footer.officialSite}</a>
      </p>
      <p>{footer.howMade}</p>
      <h2>{footer.privacyHeading}</h2>
      <p>{footer.privacy}</p>
      <Clear />
      <p className="credit">
        <span>{footer.madeBy}</span>
        {Object.entries(MAKER_LINKS).map(([name, address]) => (
          <a key={name} href={address}>
            {name}
          </a>
        ))}
      </p>
    </footer>
  );
}

function Clear() {
  const [step, setStep] = useState<"idle" | "asking" | "kept" | "cleared">("idle");

  if (step === "asking") {
    return (
      <div className="clear" role="group" aria-labelledby="clear-question">
        <p id="clear-question">{footer.clearConfirm}</p>
        {/* At the end of the page this comes up under the finger, and an impatient second tap must do no harm. */}
        <button type="button" className="button button-plain" autoFocus onClick={() => setStep("kept")}>
          {text.common.cancel}
        </button>
        <button
          type="button"
          className="text-button"
          onClick={() => {
            store.clear();
            setPhoto(undefined);
            // An undo would bring back part of what was just cleared.
            hush();
            setStep("cleared");
          }}
        >
          {footer.clearSure}
        </button>
      </div>
    );
  }
  return (
    <div className="clear">
      <button type="button" className="text-button" autoFocus={step !== "idle"} onClick={() => setStep("asking")}>
        {footer.clear}
      </button>
      <p role="status">{step === "cleared" && footer.cleared}</p>
    </div>
  );
}
