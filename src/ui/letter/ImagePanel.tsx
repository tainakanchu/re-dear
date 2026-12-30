import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { LIMITS, type ImageAmount, type ImageDesign, type ImageSize } from "../../../shared/types.ts";
import { FIVE } from "../../lib/five.ts";
import { store } from "../../state/index.ts";
import { text } from "../../text.ts";
import { Choice } from "../Choice.tsx";
import { glide } from "../motion.ts";
import { leaveOnEnter } from "../press.ts";
import { at, hush } from "../quiet.ts";
import { QuietBar } from "../QuietBar.tsx";
import { useMediaQuery } from "../useMediaQuery.ts";
import { useValue } from "../value.ts";
import { Actions } from "./Actions.tsx";
import { Chooser } from "./Chooser.tsx";
import { FilmPlace } from "./FilmPlace.tsx";
import { Finished } from "./Finished.tsx";
import { freePlaces, isChoice } from "./five.ts";
import { letter } from "./letter.ts";
import { LetterView } from "./LetterView.tsx";
import { MissedShows } from "./MissedShows.tsx";
import { PhotoPicker } from "./PhotoPicker.tsx";

const { image } = text;

const designs = (["stamps", "letter", "cover"] satisfies ImageDesign[]).map((value) => ({
  value,
  label: image.designs[value],
}));
const amounts = (["five", "all"] satisfies ImageAmount[]).map((value) => ({ value, label: image.amounts[value] }));
const sizes = (["story", "feed"] satisfies ImageSize[]).map((value) => ({ value, label: image.sizes[value] }));

const LOW = "(max-width: 559px) and (max-height: 640px), (min-width: 960px) and (max-height: 800px)";

/** Whether the window is low. If it is the keyboard of a phone that makes it so, what is typed in must not jump. */
function useLowWindow(): boolean {
  const matches = useMediaQuery(LOW);
  const [low, setLow] = useState(matches);
  if (low !== matches && !document.activeElement?.matches('input[type="text"]')) setLow(matches);
  return low;
}

/** The letter and everything that can be done with it. It says itself what has happened here. */
export function ImagePanel() {
  const { options, missing } = useValue(letter);
  const { design, selected } = options;
  const isMore = selected.length > FIVE;
  const choice = isChoice(options);
  const low = useLowWindow();
  const panel = useRef<HTMLDivElement>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const photo = design === "cover" && <PhotoPicker input={photoInput} />;
  const missedShows = freePlaces(options) > 0 && <MissedShows />;

  useEffect(() => {
    if (isMore) store.see(selected.map(({ id }) => id));
  }, [isMore, selected]);

  /** Whatever gets another place by a change moves there. */
  function change(apply: () => void) {
    const parts = panel.current?.querySelectorAll(":scope > :not(.settings), .settings > *, .actions > *");
    at("letter", () => glide(parts ?? [], () => flushSync(apply)));
  }

  function setAmount(amount: ImageAmount) {
    // What was said about a choice of five means nothing once all of them are on the letter.
    hush();
    change(() => store.setAmount(amount));
  }

  return (
    <div ref={panel} className="panel" data-choice={choice} data-low={low}>
      <Choice
        className="designs"
        label={image.designLabel}
        sliding
        options={designs}
        value={design}
        onChange={(next) => change(() => store.setDesign(next))}
      />
      <FilmPlace>
        <LetterView change={change} onEmptyCover={() => photoInput.current?.click()} />
      </FilmPlace>
      <div className="settings">
        {isMore && design !== "cover" && (
          <Choice
            label={image.amountLabel}
            sliding
            options={amounts}
            value={choice ? "five" : "all"}
            onChange={setAmount}
          />
        )}
        {/* Below the letter, it would push the chooser out of sight. */}
        {choice && photo}
        <Choice
          className="sizes"
          label={image.sizeLabel}
          sliding
          options={sizes}
          value={options.size}
          onChange={(size) => change(() => store.setSize(size))}
        />
        <label>
          <span className="field-label">{image.nameLabel}</span>
          <input
            type="text"
            value={options.name}
            maxLength={LIMITS.name}
            placeholder={image.namePlaceholder}
            autoComplete="nickname"
            enterKeyHint="done"
            onChange={(event) => store.setName(event.target.value)}
            onKeyDown={leaveOnEnter}
          />
        </label>
        {!choice && missedShows}
        {missing !== "stamp" && design !== "letter" && !choice && <p className="hint">{image.tapHint}</p>}
      </div>
      {!choice && photo}
      {choice && <Chooser change={change} notice={<QuietBar spots={["letter"]} change={change} />} />}
      {/* It comes when one is left out, and must not push away the others under the finger. */}
      {choice && missedShows}
      <Actions notice={<QuietBar spots={choice ? ["sending"] : ["letter", "sending"]} change={change} />} />
      <Finished />
    </div>
  );
}
