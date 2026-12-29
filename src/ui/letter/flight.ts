/** Stamps on their way from the list to the letter, over everything else on the page. */
import { drawStamp, landing, type StampPicture, type StampPose } from "../../art/landing.ts";
import { STAMP } from "../../art/stamp.ts";
import { fade } from "../motion.ts";

/** More of them at once would be a swarm. */
const AT_ONCE = 6;
/** Room around a stamp for its shadow while it is held up, as a share of its width. */
const MARGIN = 0.2;
const STEPS = 14;

/** A letter on the page: where it is in the window, and how large a pixel of the image is there. */
export interface Target {
  left: number;
  top: number;
  scale: number;
}

export function targetOf(letter: Element, imageWidth: number): Target {
  const { left, top, width } = letter.getBoundingClientRect();
  return { left, top, scale: width / imageWidth };
}

/** The stamp in the list as if it was held there over the letter, in pixels of the image; null when it is out of sight. */
export function heldInList(id: string, { left, top, scale }: Target): StampPose | null {
  const stamp = document.querySelector<HTMLElement>(`.list [data-stamp="${CSS.escape(id)}"]`);
  if (!stamp || document.querySelector("dialog[open]")) return null;
  const box = stamp.getBoundingClientRect();
  const [x, y] = [(box.left + box.right) / 2, (box.top + box.bottom) / 2];
  if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) return null;
  return { x: (x - left) / scale, y: (y - top) / scale, w: stamp.offsetWidth / scale, angle: -8, lift: 1 };
}

export interface Flight {
  /** When it is over its place. */
  arrived: Promise<unknown>;
  /** The letter goes on with the stamp. */
  end: () => void;
  /** It has been taken off again before it arrived. */
  vanish: () => void;
}

const inAir = new Set<Flight>();

interface Course {
  from: StampPose;
  to: StampPose;
  target: Target;
  /** In ms: when it starts and how long the whole way takes. */
  begin: number;
  duration: number;
  /** The share of the time after which it is over its place and `end` is called. */
  until: number;
}

/** Null when enough stamps are in the air already. The picture is sharp enough for the largest size on the way. */
export function fly({ shadow, picture }: StampPicture, course: Course): Flight | null {
  if (inAir.size >= AT_ONCE) return null;
  const { from, to, target, begin, duration, until } = course;
  const [w, h] = [to.w * (1 + 2 * MARGIN), (to.w * STAMP.height) / STAMP.width + 2 * MARGIN * to.w];
  const copy = document.createElement("canvas");
  const pixels = picture.width / to.w;
  copy.width = Math.ceil(w * pixels);
  copy.height = Math.ceil(h * pixels);
  const ctx = copy.getContext("2d");
  if (!ctx) return null;
  ctx.scale(copy.width / w, copy.height / h);
  drawStamp(ctx, { shadow, picture }, { x: w / 2, y: h / 2, w: to.w, angle: 0, lift: 1 });

  copy.className = "flight";
  const [width, height] = [w * target.scale, h * target.scale];
  Object.assign(copy.style, { width: `${width}px`, height: `${height}px` });
  document.body.append(copy);
  const steps = Array.from({ length: STEPS + 1 }, (_, i): Keyframe => {
    const { x, y, w: size, angle } = landing(from, to, (i / STEPS) * until);
    const [left, top] = [target.left + x * target.scale - width / 2, target.top + y * target.scale - height / 2];
    return { transform: `translate(${left}px, ${top}px) rotate(${angle}deg) scale(${size / to.w})` };
  });
  const options = { duration: duration * until, fill: "both" } as const;
  const way = copy.animate(steps, options);
  // Not seen before its turn comes.
  const look = copy.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1 }], options);
  // By the clock of the letter, which takes the stamp over in the middle of its way.
  way.startTime = look.startTime = begin;

  const flight: Flight = {
    arrived: way.finished.catch(() => {}),
    end() {
      copy.remove();
      inAir.delete(flight);
    },
    vanish() {
      copy.animate([{ opacity: 0 }], { ...fade(), fill: "forwards" }).finished.then(flight.end, flight.end);
    },
  };
  inAir.add(flight);
  return flight;
}
