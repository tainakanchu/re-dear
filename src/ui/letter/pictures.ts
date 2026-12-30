/** Stamps as pictures that can be moved quickly. Each is made once and used until it is too small or far too large. */
import { drawStamp, finishDrawing, pictureOfStamp, type StampPicture, type StampPose } from "../../art/landing.ts";
import type { PlacedStamp } from "../../art/layout.ts";
import { placedScene } from "../../art/letter.ts";
import { NAMED, STAMP, type StampItem } from "../../art/stamp.ts";

/** A stamp as it lies in its place, shadow and all, to be copied pixel by pixel. */
export interface LaidPicture {
  picture: HTMLCanvasElement;
  /** From the centre of the stamp, in pixels of the canvas. */
  left: number;
  top: number;
}

export function layDown(stamp: StampPicture, { w, angle }: StampPose, scale: number): LaidPicture {
  const [width, height] = [w * scale, (w * scale * STAMP.height) / STAMP.width];
  const [cos, sin] = [Math.cos((angle * Math.PI) / 180), Math.abs(Math.sin((angle * Math.PI) / 180))];
  const shadow = 4 * (width / STAMP.width) + 2;
  const [left, top] = [(width * cos + height * sin) / 2 + shadow, (width * sin + height * cos) / 2 + shadow];
  const picture = Object.assign(document.createElement("canvas"), { width: Math.ceil(2 * left), height: Math.ceil(2 * top) });
  const ctx = picture.getContext("2d");
  if (ctx) {
    ctx.scale(scale, scale);
    drawStamp(ctx, stamp, { x: left / scale, y: top / scale, w, angle, lift: 0 });
  }
  return { picture, left, top };
}

export interface Pictures {
  get: (id: string) => StampPicture | undefined;
  /** True if one had to be made. `width` is in pixels of the canvas; on the move, less than half of it does as well. */
  prepare: (item: StampItem, place: PlacedStamp, width: number, exact?: boolean) => boolean;
  /** Has everything drawn that browsers have put off, with these canvases, so that the movement does not stumble. */
  finish: (canvases: readonly HTMLCanvasElement[]) => void;
  clear: () => void;
}

export function createPictures(): Pictures {
  const made = new Map<string, { of: string; width: number; picture: StampPicture }>();
  let unfinished: HTMLCanvasElement[] = [];
  return {
    get: (id) => made.get(id)?.picture,
    prepare(item, place, width, exact = false) {
      // A narrow one says less, in larger type.
      const of = [item.date, item.city, item.name, item.motif, place.w < NAMED].join("\n");
      const known = made.get(item.id);
      const [least, most] = exact ? [0.9, 1.6] : [0.45, 3];
      if (known?.of === of && known.width >= width * least && known.width <= width * most) return false;
      const picture = pictureOfStamp(placedScene(item, place), width);
      made.set(item.id, { of, width, picture });
      unfinished.push(picture.picture);
      return true;
    },
    finish(canvases) {
      finishDrawing([...canvases, ...unfinished]);
      unfinished = [];
    },
    clear() {
      made.clear();
      unfinished = [];
    },
  };
}
