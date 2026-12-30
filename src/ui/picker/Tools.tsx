import { useMemo, useState } from "react";
import { shows } from "../../../shared/data.ts";
import { doorAreas, type Filters } from "../../lib/picker.ts";
import { text } from "../../text.ts";
import { Choice } from "../Choice.tsx";
import { Icon } from "../icons.tsx";
import { leaveOnEnter } from "../press.ts";

interface ToolsProps {
  filters: Filters;
  spanning: boolean;
  onFilter: (filters: Partial<Filters>) => void;
}

const { picker } = text;

/** Search and "only selected", which stay at the top while the list scrolls, and the areas, which do not. */
export function Tools({ filters, spanning, onFilter }: ToolsProps) {
  const { query, door, area, onlySelected } = filters;
  const areas = useMemo(
    () => [{ value: "", label: picker.allAreas }, ...doorAreas(shows, door).map((value) => ({ value, label: value }))],
    [door],
  );
  return (
    <>
      <div className="tools">
        <Search query={query} onSearch={(next) => onFilter({ query: next })} />
        <button
          type="button"
          className="only"
          aria-pressed={onlySelected}
          onClick={() => onFilter({ onlySelected: !onlySelected })}
        >
          {picker.onlySelected}
        </button>
      </div>
      {!spanning && (
        <Choice
          className="areas"
          label={picker.areaLabel}
          quietLabel
          options={areas}
          value={area ?? ""}
          onChange={(value) => onFilter({ area: value || null })}
        />
      )}
    </>
  );
}

function Search({ query, onSearch }: { query: string; onSearch: (query: string) => void }) {
  // Half-typed Zhuyin would match nothing, so the search waits for the characters. Not for plain Latin letters:
  // Android keyboards compose every word, and the list has to follow as it is typed.
  const [composing, setComposing] = useState<string | null>(null);

  function settle(value: string) {
    setComposing(null);
    onSearch(value);
  }

  return (
    <div className="search" role="search">
      <Icon name="search" />
      <input
        type="search"
        aria-label={picker.searchLabel}
        placeholder={picker.searchPlaceholder}
        value={composing ?? query}
        autoComplete="off"
        enterKeyHint="search"
        onChange={(event) => {
          const { value } = event.target;
          const { isComposing, data } = event.nativeEvent as InputEvent;
          if (isComposing && /[^\x20-\x7e]/.test(data ?? value)) setComposing(value);
          else settle(value);
        }}
        onCompositionEnd={(event) => settle(event.currentTarget.value)}
        onKeyDown={leaveOnEnter}
      />
      {(composing ?? query) !== "" && (
        <button
          type="button"
          aria-label={picker.clearSearch}
          // The keyboard stays for the next word. While characters are composed it does not: leaving the field ends that.
          onMouseDown={(event) => composing === null && event.preventDefault()}
          onClick={() => settle("")}
        >
          <Icon name="close" />
        </button>
      )}
    </div>
  );
}
