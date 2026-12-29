import { useRef, type ReactNode } from "react";
import { LIMITS, type ImageDesign, type ImageSize } from "../../../shared/types.ts";
import { store } from "../../state/index.ts";
import { text } from "../../text.ts";
import { Choice } from "../Choice.tsx";
import { useValue } from "../value.ts";
import { Actions } from "./Actions.tsx";
import { CoverStamps } from "./CoverStamps.tsx";
import { FilmPlace } from "./FilmPlace.tsx";
import { Finished } from "./Finished.tsx";
import { letter } from "./letter.ts";
import { LetterView } from "./LetterView.tsx";
import { PhotoPicker } from "./PhotoPicker.tsx";

const { image } = text;

const designs = (["stamps", "letter", "cover"] satisfies ImageDesign[]).map((value) => ({
  value,
  label: image.designs[value],
}));
const sizes = (["story", "feed"] satisfies ImageSize[]).map((value) => ({ value, label: image.sizes[value] }));

/** The letter and everything that can be done with it. */
export function ImagePanel({ notice }: { notice?: ReactNode }) {
  const { options, missing } = useValue(letter);
  const photoInput = useRef<HTMLInputElement>(null);
  return (
    <div className="panel">
      <Choice
        className="designs"
        label={image.designLabel}
        options={designs}
        value={options.design}
        onChange={store.setDesign}
      />
      <FilmPlace>
        <LetterView onEmptyCover={() => photoInput.current?.click()} />
      </FilmPlace>
      {options.design === "cover" && (
        <>
          <PhotoPicker input={photoInput} />
          <CoverStamps />
        </>
      )}
      <div className="settings">
        <Choice
          label={image.sizeLabel}
          options={sizes}
          value={options.size}
          onChange={store.setSize}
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
          />
        </label>
        {missing !== "stamp" && options.design !== "letter" && <p className="hint">{image.tapHint}</p>}
      </div>
      <Actions notice={notice} />
      <Finished />
    </div>
  );
}
