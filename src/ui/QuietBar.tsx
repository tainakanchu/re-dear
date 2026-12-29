import { text } from "../text.ts";
import { hush, notice } from "./quiet.ts";
import { useValue } from "./value.ts";

export function QuietBar() {
  const current = useValue(notice);
  const undo = current?.undo;
  return (
    <div className="quiet" data-empty={current === null}>
      <p role="status">{current?.message}</p>
      {undo && (
        <button
          type="button"
          onClick={() => {
            undo();
            hush();
          }}
        >
          {text.quiet.undo}
        </button>
      )}
    </div>
  );
}
