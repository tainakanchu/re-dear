/**
 * Where the stamps of a letter are while some are put on or taken off and the others make room for them. A stamp that
 * gets another place on its way goes on from where it is.
 */
import { between, landing, type StampPose } from "../../art/landing.ts";
import type { Pace } from "../motion.ts";

export interface Held extends StampPose {
  /** 0 cannot be seen, 1 is all there. */
  alpha: number;
}

export interface Track {
  /** "land" is the long way from the list, "drop" the short one from right above the place. */
  way: "glide" | "land" | "drop" | "lift";
  from: Held;
  to: StampPose;
  /** In ms, like all times here. */
  begin: number;
  /** The place it has got while it was in the air: it lands where it was sent and then makes room like the others. */
  then?: StampPose;
}

export type Paces = Record<Track["way"], Pace>;

/** The topmost last. */
export type Tracks = Map<string, Track>;

export interface Place {
  id: string;
  rest: StampPose;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

const isLanding = ({ way }: Track) => way === "land" || way === "drop";

export const isOver = ({ way, begin }: Track, time: number, paces: Paces): boolean => time >= begin + paces[way].duration;

/** The share of its time that has passed. */
export function passed(track: Track, time: number, paces: Paces): number {
  if (isOver(track, time, paces)) return 1;
  return clamp((time - track.begin) / paces[track.way].duration);
}

export function poseOf(track: Track, time: number, paces: Paces): Held {
  const { way, from, to } = track;
  const done = paces[way].ease(passed(track, time, paces));
  if (isLanding(track)) return { ...landing(from, to, done), alpha: from.alpha + (1 - from.alpha) * clamp(done * 4) };
  return { ...between(from, to, done), alpha: way === "lift" ? from.alpha * (1 - done) : 1 };
}

/** All stamps in their places. */
export const settled = (places: readonly Place[]): Tracks =>
  new Map(places.map(({ id, rest }) => [id, { way: "glide", from: { ...rest, alpha: 1 }, to: rest, begin: -Infinity }]));

/** The stamps get new places. `arrive` says from where and when the ones come that were not there before. */
export function rearrange(
  tracks: Tracks,
  places: readonly Place[],
  time: number,
  paces: Paces,
  arrive: (place: Place) => Pick<Track, "way" | "from" | "begin">,
): Tracks {
  const next: Tracks = new Map();
  for (const place of places) {
    const { id, rest } = place;
    const track = tracks.get(id);
    if (!track) next.set(id, { to: rest, ...arrive(place) });
    else if (isLanding(track) && !isOver(track, time, paces)) next.set(id, { ...track, then: rest });
    else {
      const way = track.way === "lift" ? "drop" : "glide";
      next.set(id, { way, from: poseOf(track, time, paces), to: rest, begin: time });
    }
  }
  for (const [id, track] of tracks) {
    if (next.has(id)) continue;
    if (track.way === "lift") {
      next.set(id, track);
      continue;
    }
    const from = poseOf(track, time, paces);
    next.set(id, { way: "lift", from, to: { ...from, angle: from.angle + 7, lift: 1 }, begin: time });
  }
  return next;
}

/** Clears away what has been taken off and sends on what has landed in a former place. False when all lie still. */
export function advance(tracks: Tracks, time: number, paces: Paces): boolean {
  let moving = false;
  for (const [id, track] of tracks) {
    if (!isOver(track, time, paces)) moving = true;
    else if (track.way === "lift") tracks.delete(id);
    else if (track.then) {
      const begin = track.begin + paces[track.way].duration;
      tracks.set(id, { way: "glide", from: { ...track.to, alpha: 1 }, to: track.then, begin });
      moving = true;
    }
  }
  return moving;
}
