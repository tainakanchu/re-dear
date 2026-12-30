import { useLayoutEffect, useMemo, useRef, type CSSProperties, type MouseEvent } from "react";
import { shows } from "../../shared/data.ts";
import { imageSize, loadLetterFonts } from "../art/letter.ts";
import { isInsideApp } from "../share/image.ts";
import { text } from "../text.ts";
import { ByHand } from "./ByHand.tsx";
import { letterOnPage } from "./letter/letter.ts";
import { Preview } from "./letter/Preview.tsx";
import type { Stage } from "./letter/stage.ts";
import { slideTo, timing } from "./motion.ts";
import { beginWhen, opening } from "./opening.ts";
import { listedItem } from "./shows.ts";
import { useValue } from "./value.ts";

const { cover } = text;

/** Each sentence starts on a line of its own; the breakup letter is not torn apart at the end of one. */
const intro = cover.intro.replace("分手信", "分\u2060手\u2060信").match(/[^。]+。?/g);

/** Three stamps for the letter shown before anything is chosen; the drawings that go best together come first. */
const sample = ["envelope", "road", "rabbit", "lips", "car", "cloud"]
  .flatMap(
    (motif) =>
      shows.map(({ id }) => listedItem(id)).find((item) => item.region === "TW" && item.tour?.motif === motif) ?? [],
  )
  .slice(0, 3)
  .sort((a, b) => a.date.localeCompare(b.date));

/** The page slides to the list. Only then does the link what links do: it changes the address and moves the focus. */
function slideToList(event: MouseEvent<HTMLAnchorElement>): void {
  const list = document.getElementById("picker");
  if (!list || event.metaKey || event.ctrlKey || event.shiftKey || timing("slide").duration === 0) return;
  event.preventDefault();
  slideTo(list, () => {
    location.hash = "picker";
  });
}

/** The first screen, composed like a record sleeve: a wide frame, few words, one picture. */
export function Cover() {
  const { options, missing } = useValue(letterOnPage);
  const shown = useMemo(() => {
    if (missing === "stamp") return { ...options, items: sample, design: "stamps" as const };
    return missing === "photo" ? { ...options, design: "stamps" as const } : options;
  }, [options, missing]);
  const { width, height } = imageSize(shown.size);
  const state = useValue(opening);
  const stage = useRef<Stage>(null);
  const first = useRef(shown);

  useLayoutEffect(() => {
    if (state === "closed") {
      stage.current?.close();
      void beginWhen(loadLetterFonts(first.current));
    } else if (state === "begun") {
      stage.current?.open();
    } else {
      stage.current?.finish();
    }
  }, [state]);

  return (
    <header className="cover">
      <p className="cover-note">{cover.unofficial}</p>
      <div className="cover-words">
        <h1>
          <span className="cover-title">
            {cover.title}
            <ByHand>{cover.titleByHand}</ByHand>
          </span>
          <span className="cover-subtitle">{cover.subtitle}</span>
        </h1>
        <p className="cover-intro">
          {intro?.map((sentence) => (
            <span key={sentence}>{sentence}</span>
          ))}
        </p>
        <p className="cover-how">{cover.how}</p>
        {isInsideApp() && (
          <p className="problem">
            {cover.insideApp} {/ Line\//.test(navigator.userAgent) && <a href="?openExternalBrowser=1">{cover.leaveApp}</a>}
          </p>
        )}
        <a className="button" href="#picker" onClick={slideToList}>
          {cover.start}
        </a>
      </div>
      <div className="cover-letter" style={{ "--ratio": width / height } as CSSProperties}>
        <Preview
          options={shown}
          label={missing === "stamp" ? cover.sampleAlt : text.image.previewAlt}
          stage={stage}
        />
      </div>
    </header>
  );
}
