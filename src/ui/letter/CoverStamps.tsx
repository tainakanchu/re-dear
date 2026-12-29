import { COVER_STAMPS } from "../../art/letter.ts";
import { text } from "../../text.ts";
import { showName } from "../shows.ts";
import { StampFace } from "../StampFace.tsx";
import { useValue } from "../value.ts";
import { letter, setCoverStamps } from "./letter.ts";

/** Which stamps go on the cover, once there are more than fit. */
export function CoverStamps() {
  const { items, coverStampIds } = useValue(letter).options;
  if (items.length <= COVER_STAMPS) return null;

  const all = items.map(({ id }) => id);
  const picked = coverStampIds?.filter((id) => all.includes(id));
  const shown = picked?.length ? picked : all.slice(-COVER_STAMPS);

  function toggle(id: string) {
    // One more than fit takes the place of the one picked first.
    const next = shown.includes(id) ? shown.filter((other) => other !== id) : [...shown, id].slice(-COVER_STAMPS);
    if (next.length > 0) setCoverStamps(next);
  }

  return (
    <div className="cover-stamps" role="group" aria-labelledby="cover-stamps-label">
      <p id="cover-stamps-label">{text.image.coverStamps}</p>
      <div>
        {[...items].reverse().map((item) => (
          <button
            key={item.id}
            type="button"
            className="stamp"
            aria-pressed={shown.includes(item.id)}
            onClick={() => toggle(item.id)}
          >
            <StampFace item={item} title={showName(item)} on={shown.includes(item.id)} />
          </button>
        ))}
      </div>
    </div>
  );
}
