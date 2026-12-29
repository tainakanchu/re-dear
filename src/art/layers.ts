/** The finished letter taken apart into pictures that can be moved: the sheet with its words, and every stamp by itself. */
import { drawEnvelope, type EnvelopeState } from "./envelope.ts";
import { drawStamp, pictureOfStamp, restingPose, type StampPicture, type StampPose } from "./landing.ts";
import { drawGround, drawSheet, PAGES, placedScene, type LetterOptions, type Page } from "./letter.ts";
import type { Context2D } from "./scene.ts";

export interface StampLayer {
  id: string;
  /** Where it lies on the finished letter. */
  rest: StampPose;
  picture: StampPicture;
}

export interface LetterLayers {
  page: Page;
  /** Everything on the paper but the stamps; as large as the image and clear around the paper. */
  sheet: HTMLCanvasElement;
  /** The topmost last. */
  stamps: readonly StampLayer[];
}

/**
 * `scale` is the size of the canvas they are for, as a share of the full image. Before a movement starts, `finishDrawing`
 * can be given their pictures, so that its first moments do not stumble.
 */
export function createLayers(options: LetterOptions, scale = 1): LetterLayers {
  const page = PAGES[options.size];
  const sheet = document.createElement("canvas");
  sheet.width = Math.round(page.width * scale);
  sheet.height = Math.round(page.height * scale);
  const ctx = sheet.getContext("2d");
  if (!ctx) throw new Error("No canvas");
  ctx.scale(sheet.width / page.width, sheet.height / page.height);
  const items = new Map(options.items.map((item) => [item.id, item]));
  const stamps = drawSheet(ctx, options).map((place): StampLayer => ({
    id: place.id,
    rest: restingPose(place),
    picture: pictureOfStamp(placedScene(items.get(place.id)!, place), place.w * scale),
  }));
  return { page, sheet, stamps };
}

export interface LetterState extends EnvelopeState {
  /** Stamps on the sheet, the topmost last; they are moved with it. */
  stamps: readonly { picture: StampPicture; pose: StampPose }[];
}

const resting = ({ stamps }: LetterLayers): LetterState["stamps"] => stamps.map(({ picture, rest }) => ({ picture, pose: rest }));

/** Draws the letter from its layers, in the coordinates of the image. Without a state it lies as in the finished picture. */
export function drawLayers(ctx: Context2D, layers: LetterLayers, state: Partial<LetterState> = {}): void {
  const { flap = 1, out = 1, stamps = resting(layers) } = state;
  const { page, sheet } = layers;
  drawGround(ctx, page);
  drawEnvelope(ctx, page, { flap, out }, () => {
    ctx.drawImage(sheet, 0, 0, page.width, page.height);
    for (const { picture, pose } of stamps) drawStamp(ctx, picture, pose);
  });
}
