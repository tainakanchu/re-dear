import { useEffect, useRef } from "react";
import type { PlacedStamp } from "../../art/layout.ts";
import { imageSize, loadLetterFonts, renderLetter, type LetterOptions } from "../../art/letter.ts";
import { useValue } from "../value.ts";
import { letter } from "./letter.ts";

interface PreviewProps {
  options: LetterOptions;
  label: string;
  /** Told where the stamps are, in pixels of the full image. */
  onDrawn?: (stamps: readonly PlacedStamp[]) => void;
}

/** A letter on the page, drawn by the same code as the picture that is sent. */
export function Preview({ options, label, onDrawn }: PreviewProps) {
  const { fonts } = useValue(letter);
  const canvas = useRef<HTMLCanvasElement>(null);
  const { width, height } = imageSize(options.size);

  useEffect(() => {
    // Drawn at once in whatever is there; `fonts` changes and draws it again when these arrive.
    void loadLetterFonts(options);
  }, [options]);

  useEffect(() => {
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!element || !ctx) return;
    let inView = false;
    let drawnWidth = 0;
    const draw = () => {
      const pixels = Math.min(width, Math.round(element.clientWidth * window.devicePixelRatio));
      if (!inView || pixels === drawnWidth) return;
      drawnWidth = pixels;
      element.width = pixels;
      element.height = Math.round((pixels * height) / width);
      ctx.scale(pixels / width, element.height / height);
      const { stamps } = renderLetter(ctx, options);
      onDrawn?.(stamps);
    };
    // Reports only after the tap that changed the letter is on the screen, so drawing never holds a tap up.
    const view = new IntersectionObserver((entries) => {
      inView = entries.at(-1)?.isIntersecting ?? false;
      draw();
    });
    const size = new ResizeObserver(draw);
    view.observe(element);
    size.observe(element);
    return () => {
      view.disconnect();
      size.disconnect();
    };
  }, [options, fonts, width, height, onDrawn]);

  return (
    <canvas
      ref={canvas}
      className="preview"
      role="img"
      aria-label={label}
      style={{ aspectRatio: `${width} / ${height}` }}
    />
  );
}
