import { useLayoutEffect, useRef } from "react";
import { fonts } from "../art/fonts.ts";
import { createWriting } from "../art/writing.ts";
import { now } from "./motion.ts";
import { opening } from "./opening.ts";
import { useValue } from "./value.ts";

/** When the pen begins, and how long it writes, in ms. */
const BEGIN = 420;
const DURATION = 1000;

/** The title in the hand of the letter: it is written while the page opens. */
export function ByHand({ children }: { children: string }) {
  const state = useValue(opening);
  const words = useRef<HTMLSpanElement>(null);
  const paper = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const [text, canvas] = [words.current, paper.current];
    const ctx = canvas?.getContext("2d");
    if (state !== "begun" || !text || !canvas || !ctx) return;
    const size = parseFloat(getComputedStyle(text).fontSize);
    const scale = window.devicePixelRatio;
    // The strokes reach out of the line on all sides.
    const [left, top] = [canvas.offsetLeft - text.offsetLeft, canvas.offsetTop - text.offsetTop];
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    ctx.font = getComputedStyle(text).font;
    // Firefox before version 116 does not tell them; these are the ones of this hand.
    const { fontBoundingBoxAscent: up = size * 0.935, fontBoundingBoxDescent: down = size * 0.392 } = ctx.measureText(children);
    const y = (text.offsetHeight - up - down) / 2 + up;
    const writing = createWriting({ text: children, font: fonts.latinHand, size, x: 0, y }, scale);
    let begin: number | undefined;
    let request = requestAnimationFrame(function write() {
      begin ??= now() + BEGIN;
      const done = (now() - begin) / DURATION;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(scale, 0, 0, scale, -left * scale, -top * scale);
      writing.draw(ctx, done);
      if (done < 1) request = requestAnimationFrame(write);
    });
    return () => cancelAnimationFrame(request);
  }, [state, children]);

  return (
    <span className="cover-by-hand" lang="en" data-written={state === "over"}>
      <span ref={words}>{children}</span>
      {state !== "over" && <canvas ref={paper} aria-hidden="true" />}
    </span>
  );
}
