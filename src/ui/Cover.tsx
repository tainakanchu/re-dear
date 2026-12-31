import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { shows } from "../../shared/data.ts";
import { imageSize } from "../art/letter.ts";
import { isInsideApp } from "../share/image.ts";
import { text } from "../text.ts";
import { ByHand, readyToWrite } from "./ByHand.tsx";
import { hintAfter } from "./hint.ts";
import { letterOnPage } from "./letter/letter.ts";
import { Preview } from "./letter/Preview.tsx";
import type { Stage } from "./letter/stage.ts";
import { ROOM, STILL } from "./letter/unfolding.ts";
import { hasJustStopped, slide, timing } from "./motion.ts";
import { listedItem } from "./shows.ts";
import { useValue } from "./value.ts";
import { layoutOf, placeWhen, unfoldWithScroll } from "./way.ts";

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
function slideToList(event: MouseEvent<HTMLAnchorElement>, time: "slide" | "unfold"): void {
  const list = document.getElementById("picker");
  if (!list || event.metaKey || event.ctrlKey || event.shiftKey || timing(time).duration === 0) return;
  event.preventDefault();
  const margin = parseFloat(getComputedStyle(list).scrollMarginTop);
  slide(() => window.scrollY + list.getBoundingClientRect().top - margin, time, () => {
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
  const room = ROOM / height;
  /** There is a letter to send, and with it the bar that the one on the cover lies above. */
  const own = missing !== "stamp";
  const way = useRef<HTMLElement>(null);
  const stage = useRef<Stage>(null);
  /** The letter still has to be unfolded, by the scroll or by a tap on it. */
  const [closed, setClosed] = useState(false);

  useLayoutEffect(() => {
    if (!way.current) return;
    return unfoldWithScroll(way.current, room, ({ done, covered }) => {
      stage.current?.unfold(done, covered);
      setClosed(done < STILL);
    });
    // The bar can move the letter without changing the size of anything.
  }, [room, own]);

  // A letter that lies there open anyway, as for people who ask for less motion, takes no notice of it.
  useEffect(() => hintAfter(readyToWrite(cover.titleByHand), (flap) => stage.current?.lift(flap)), []);

  /** The page slides on until the letter lies there open, and a little further, because it stops at whole pixels. */
  function open() {
    // Whoever has stopped the page by a touch on the letter wants it to stay there.
    if (hasJustStopped()) return;
    slide(() => {
      const layout = way.current && layoutOf(way.current);
      return layout ? placeWhen(STILL + 0.01, layout, room) : window.scrollY;
    }, "unfold");
  }

  return (
    <header ref={way} className="cover-way" data-own={own}>
      <div className="cover">
        <div className="cover-page">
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
            <a className="button" href="#picker" onClick={(event) => slideToList(event, closed ? "unfold" : "slide")}>
              {cover.start}
            </a>
          </div>
        </div>
        <div
          className="cover-letter"
          data-closed={closed}
          style={{ "--ratio": width / height } as CSSProperties}
          onClick={closed ? open : undefined}
        >
          <Preview
            options={shown}
            label={missing === "stamp" ? cover.sampleAlt : text.image.previewAlt}
            stage={stage}
          />
        </div>
      </div>
    </header>
  );
}
