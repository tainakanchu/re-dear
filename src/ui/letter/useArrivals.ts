import { useEffect, useRef, useState, type RefObject } from "react";
import { pictureOfStamp, restingPose } from "../../art/landing.ts";
import type { PlacedStamp } from "../../art/layout.ts";
import { PAGES, placedScene, stampPlaces } from "../../art/letter.ts";
import { afterPaint, nod, now, pace, turnOf } from "../motion.ts";
import { fly, heldInList, type Flight, type Target } from "./flight.ts";
import type { Options } from "./letter.ts";
import { WIDTH } from "./pages.ts";

/** Where the small letter is when the bar has come in; both may still be on their way. */
function targetIn(bar: HTMLElement, letter: HTMLElement): Target {
  const [from, to] = [bar.getBoundingClientRect(), letter.getBoundingClientRect()];
  const top = window.innerHeight - bar.offsetHeight + to.top - from.top;
  return { left: to.left, top, scale: letter.offsetWidth / WIDTH };
}

/** The place of a stamp on the letter, or the middle of the paper where the design has none for it. */
function placeOn(options: Options, id: string): PlacedStamp {
  const { zone } = PAGES[options.size];
  const places = options.design === "stamps" ? stampPlaces(options) : [];
  const [w, h] = [240, 320];
  const middle = { id, x: zone.x + (zone.w - w) / 2, y: zone.y + (zone.h - h) / 2, w, h, angle: 0 };
  return places.find((place) => place.id === id) ?? middle;
}

/**
 * On phones, what is put on in the list flies to the small letter in the bar. Returns the letter to show there: a stamp
 * is on it when it has arrived.
 */
export function useArrivals(options: Options, bar: RefObject<HTMLElement | null>, letter: RefObject<HTMLElement | null>) {
  const [shown, setShown] = useState(options);
  const latest = useRef(options);
  const flights = useRef(new Map<string, Flight>());

  useEffect(() => {
    // What was selected before and is only new to the letter does not come from the list.
    const before = new Set(latest.current.selected.map(({ id }) => id));
    const after = new Set(options.items.map(({ id }) => id));
    const added = options.items.filter(({ id }) => !before.has(id));
    latest.current = options;
    for (const [id, flight] of flights.current) {
      if (after.has(id)) continue;
      flight.vanish();
      flights.current.delete(id);
    }

    function land(id: string, flight: Flight): void {
      if (flights.current.get(id) !== flight) return;
      flights.current.delete(id);
      setShown(latest.current);
      if (letter.current) nod(letter.current);
      // Until the letter has been drawn with it.
      afterPaint(() => afterPaint(flight.end));
    }

    function launch(): void {
      if (latest.current !== options || !bar.current || !letter.current) return;
      const target = targetIn(bar.current, letter.current);
      const { duration } = pace("move");
      added.forEach((item, i) => {
        const from = heldInList(item.id, target);
        if (!from || duration === 0) return;
        const place = placeOn(options, item.id);
        const to = restingPose(place);
        const width = Math.max(from.w, to.w) * target.scale * window.devicePixelRatio;
        const picture = pictureOfStamp(placedScene(item, place), width);
        const flight = fly(picture, { from, to, target, begin: now() + turnOf(i, added.length), duration, until: 1 });
        if (!flight) return;
        flights.current.set(item.id, flight);
        void flight.arrived.then(() => land(item.id, flight));
      });
      if (flights.current.size === 0) setShown(options);
    }

    if (added.length > 0) afterPaint(launch);
    else setShown(options);
  }, [options, bar, letter]);

  useEffect(() => {
    const all = flights.current;
    return () => {
      for (const flight of all.values()) flight.end();
      all.clear();
    };
  }, []);

  return shown;
}
