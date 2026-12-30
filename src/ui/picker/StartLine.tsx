import { albums } from "../../../shared/data.ts";
import { text } from "../../text.ts";

interface StartLineProps {
  era: string | null;
  onChoose: (era: string | null) => void;
}

/** Where to begin looking. It says nothing about the person, it only moves the list. */
export function StartLine({ era, onChoose }: StartLineProps) {
  return (
    <div className="start" role="group" aria-labelledby="start-question">
      <div className="start-line">
        <p id="start-question">{text.picker.startQuestion}</p>
        <button type="button" aria-pressed={era === null} onClick={() => onChoose(null)}>
          {text.picker.fromBeginning}
        </button>
      </div>
      {albums.map(({ id, title, year }) => (
        <button key={id} type="button" aria-pressed={era === id} onClick={() => onChoose(id)}>
          <span>{title}</span>
          <span>{year}</span>
        </button>
      ))}
    </div>
  );
}
