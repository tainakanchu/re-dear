import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import type { PlacedStamp } from "../../art/layout.ts";
import { imageSize, missedPlaces } from "../../art/letter.ts";
import { formatDate } from "../../lib/format.ts";
import { text } from "../../text.ts";
import { stretchFrom } from "../motion.ts";
import { showName } from "../shows.ts";
import { useValue } from "../value.ts";
import { offerFor } from "./five.ts";
import { letter, sent, type Options } from "./letter.ts";
import { Preview } from "./Preview.tsx";
import type { Stage } from "./stage.ts";
import { stampAt } from "./stampAt.ts";

interface Picked {
  stamp: PlacedStamp;
  /** The letter it was picked on; on any other letter the stamp may lie elsewhere. */
  options: Options;
  /** How many times as wide as the letter the room for the slip is, which goes on beside it. */
  room: number;
}

interface LetterViewProps {
  /** Runs what changes the page around the letter. */
  change: (apply: () => void) => void;
  onEmptyCover: () => void;
}

/** The preview, where a tap on a stamp or on a pale print offers to take it off. */
export function LetterView({ change, onEmptyCover }: LetterViewProps) {
  const { options, missing } = useValue(letter);
  const stage = useRef<Stage>(null);
  const stamps = useRef<readonly PlacedStamp[]>([]);
  const [picked, setPicked] = useState<Picked | null>(null);
  const { width, height } = imageSize(options.size);

  const remember = useCallback((placed: readonly PlacedStamp[]) => {
    stamps.current = placed;
  }, []);

  useEffect(() => sent.subscribe(() => stage.current?.post()), []);

  // The canvas draws the picture on its way to the other size; its shadow is on the page.
  const shadow = useRef<HTMLSpanElement>(null);
  const last = useRef(height);
  useLayoutEffect(() => {
    if (shadow.current) stretchFrom(shadow.current, last.current / height);
    last.current = height;
  }, [height]);

  function pick(event: MouseEvent<HTMLElement>) {
    if (missing === "photo") {
      onEmptyCover();
      return;
    }
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * width;
    const y = ((event.clientY - box.top) / box.height) * height;
    const stamp = stampAt([...missedPlaces(options), ...stamps.current], x, y);
    const room = (event.currentTarget.closest(".panel")?.clientWidth ?? box.width) / box.width;
    setPicked(stamp ? { stamp, options, room } : null);
  }

  const { stamp, room = 1 } = picked?.options === options ? picked : {};
  const offer = stamp && offerFor(options, stamp.id);

  return (
    <div className="letter-view">
      <div className="letter-paper" onClick={pick}>
        <span ref={shadow} className="letter-shadow" />
        <Preview options={options} label={text.image.previewAlt} stage={stage} moves onPlaced={remember} />
      </div>
      {stamp && offer && (
        <>
          <span
            className="picked"
            style={{
              left: `${(stamp.x / width) * 100}%`,
              top: `${(stamp.y / height) * 100}%`,
              width: `${(stamp.w / width) * 100}%`,
              height: `${(stamp.h / height) * 100}%`,
              rotate: `${stamp.angle}deg`,
            }}
          />
          <div className="take-off" style={slipPlace(stamp, width, height, room)}>
            <span>
              {showName(offer.item)} {formatDate(offer.item.date)}
            </span>
            <button
              type="button"
              autoFocus
              onClick={() => {
                // Even if the letter stays as it is, because the last one cannot be left out.
                setPicked(null);
                change(() => offer.accept(offer.item));
              }}
              onKeyDown={(event) => {
                if (event.key !== "Escape") return;
                // Escape would close the whole sheet otherwise.
                event.preventDefault();
                setPicked(null);
              }}
            >
              {offer.label}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/** Under the stamp, or above it near the lower edge, and never past the sides of its room. */
function slipPlace({ x, y, w, h }: PlacedStamp, width: number, height: number, room: number) {
  const across = Math.min(100, Math.max(0, ((x + w / 2) / width) * 100));
  const below = (y + h) / height < 0.8;
  return {
    left: `${across}%`,
    transform: `translateX(-${across / room}%)`,
    ...(below ? { top: `${((y + h) / height) * 100}%` } : { bottom: `${(1 - y / height) * 100}%` }),
  };
}
