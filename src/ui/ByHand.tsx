import { useLayoutEffect, useRef, useState } from "react";
import { ensureFonts, fonts } from "../art/fonts.ts";
import { createWriting } from "../art/writing.ts";
import { now, pace, setMoving } from "./motion.ts";

/** When the pen begins, and how long it writes, in ms. */
const BEGIN = 420;
const DURATION = 1000;
/** Nobody waits for the pen longer than this, even if its font is not there yet. */
const PATIENCE_MS = 1200;

const seen = () =>
  new Promise<void>((resolve) => {
    const look = () => document.visibilityState === "visible" && resolve();
    document.addEventListener("visibilitychange", look);
    look();
  });

/** Settles when the pen can begin: its font is there, or late, and somebody looks at the page. */
export const readyToWrite = (text: string): Promise<void> =>
  ensureFonts(new Map([[fonts.latinHand, text]]), PATIENCE_MS).then(seen);

/** Writes the text of an element on the canvas over it and tells when that is done. Returns how to stop the pen. */
function writeOver(words: HTMLElement, canvas: HTMLCanvasElement, finished: () => void): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    finished();
    return () => {};
  }
  const text = words.textContent ?? "";
  const size = parseFloat(getComputedStyle(words).fontSize);
  const scale = window.devicePixelRatio;
  // The strokes reach out of the line on all sides.
  const [left, top] = [canvas.offsetLeft - words.offsetLeft, canvas.offsetTop - words.offsetTop];
  canvas.width = Math.round(canvas.clientWidth * scale);
  canvas.height = Math.round(canvas.clientHeight * scale);
  ctx.font = getComputedStyle(words).font;
  // Firefox before version 116 does not tell them; these are the ones of this hand.
  const { fontBoundingBoxAscent: up = size * 0.935, fontBoundingBoxDescent: down = size * 0.392 } = ctx.measureText(text);
  const y = (words.offsetHeight - up - down) / 2 + up;
  const writing = createWriting({ text, font: fonts.latinHand, size, x: 0, y }, scale);
  // On a slow phone all this takes a while, so the time counts from the first frame after it.
  let begin: number | undefined;
  let request = requestAnimationFrame(function write() {
    begin ??= now() + BEGIN;
    const done = (now() - begin) / DURATION;
    if (done >= 1) {
      finished();
      return;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, -left * scale, -top * scale);
    writing.draw(ctx, done);
    request = requestAnimationFrame(write);
  });
  return () => cancelAnimationFrame(request);
}

/** The title in the hand of the letter: it is written once, when the page has opened. */
export function ByHand({ children }: { children: string }) {
  const [written, setWritten] = useState(() => pace("page").duration === 0);
  const words = useRef<HTMLSpanElement>(null);
  const paper = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const [text, canvas] = [words.current, paper.current];
    if (written || !text || !canvas) return;
    let stop: (() => void) | undefined;
    let gone = false;
    const finish = () => setWritten(true);
    // Nobody sees it any more when the page has been scrolled on, as after a reload.
    const look = () => canvas.getBoundingClientRect().bottom < 0 && finish();
    window.addEventListener("scroll", look, { passive: true });
    setMoving(canvas, true);
    // Whoever does something meanwhile does not watch the pen.
    const release = () => setMoving(canvas, false);
    window.addEventListener("pointerdown", release, { capture: true, passive: true });
    void readyToWrite(children).then(() => {
      if (!gone) stop = writeOver(text, canvas, finish);
    });
    return () => {
      gone = true;
      stop?.();
      window.removeEventListener("scroll", look);
      window.removeEventListener("pointerdown", release, true);
      setMoving(canvas, false);
    };
  }, [children, written]);

  return (
    <span className="cover-by-hand" lang="en" data-written={written}>
      <span ref={words}>{children}</span>
      {!written && <canvas ref={paper} aria-hidden="true" />}
    </span>
  );
}
