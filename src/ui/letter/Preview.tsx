import { useLayoutEffect, useRef, type RefObject } from "react";
import type { PlacedStamp } from "../../art/layout.ts";
import { imageSize, loadLetterFonts } from "../../art/letter.ts";
import { LATE_MS, type Options } from "./letter.ts";
import { createStage, type Stage } from "./stage.ts";

interface PreviewProps {
  options: Options;
  label: string;
  /** Filled with what else can be done with the letter on the page. */
  stage?: RefObject<Stage | null>;
  /** Whether the letter changes with a movement. */
  moves?: boolean;
  /** Told where the stamps are, in pixels of the full image. Has to stay the same function. */
  onPlaced?: (stamps: readonly PlacedStamp[]) => void;
}

/** A letter on the page, drawn by the same code as the picture that is sent. */
export function Preview({ options, label, stage, moves = false, onPlaced }: PreviewProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const own = useRef<Stage>(null);
  const current = stage ?? own;
  const { width, height } = imageSize(options.size);

  useLayoutEffect(() => {
    if (!canvas.current) return;
    const created = createStage(canvas.current, { moves, onPlaced });
    current.current = created;
    return () => {
      created.dispose();
      current.current = null;
    };
  }, [current, moves, onPlaced]);

  useLayoutEffect(() => {
    // Drawn at once in whatever is there, and again when its fonts have come. Safari never fires loadingdone.
    current.current?.show(options, loadLetterFonts(options, LATE_MS));
  }, [current, options]);

  return (
    <div className="preview" role="img" aria-label={label} style={{ aspectRatio: `${width} / ${height}` }}>
      <canvas ref={canvas} lang="" />
    </div>
  );
}
