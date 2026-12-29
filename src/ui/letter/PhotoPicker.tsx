import { useState, type RefObject } from "react";
import { text } from "../../text.ts";
import { useValue } from "../value.ts";
import { letter, setPhoto } from "./letter.ts";
import { readPhoto } from "./photo.ts";

export function PhotoPicker({ input }: { input: RefObject<HTMLInputElement | null> }) {
  const { photo } = useValue(letter).options;
  const [failed, setFailed] = useState(false);

  async function choose(file: File | undefined) {
    if (!file) return;
    try {
      setPhoto(await readPhoto(file));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className="photo">
      <label className="button button-plain">
        <input
          ref={input}
          type="file"
          accept="image/*"
          className="for-readers"
          onChange={(event) => {
            void choose(event.target.files?.[0]);
            // Otherwise choosing the same file again would not count as a change.
            event.target.value = "";
          }}
        />
        {photo ? text.image.changePhoto : text.image.choosePhoto}
      </label>
      {photo && (
        <button type="button" className="text-button" onClick={() => setPhoto(undefined)}>
          {text.image.removePhoto}
        </button>
      )}
      <p className="hint">{text.image.photoStays}</p>
      {failed && (
        <p className="problem" role="alert">
          {text.image.photoFailed}
        </p>
      )}
    </div>
  );
}
