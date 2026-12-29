/** Canvases for the picture of a letter, and for the paper in it by itself. */
import { imageSize, polygon, type Page } from "../../art/letter.ts";
import { palette } from "../../art/palette.ts";

/** Both sizes of the picture are equally wide. */
export const { width: WIDTH } = imageSize("story");

/** A canvas `width` wide that is drawn on in pixels of the image. */
export function canvasFor(page: Page, width: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const height = Math.round((width * page.height) / page.width);
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No canvas");
  ctx.scale(width / page.width, height / page.height);
  return [canvas, ctx];
}

/** The paper with all that is on it, taken from a picture. Where the envelope lies over it, it is empty. */
export function paperOf(picture: HTMLCanvasElement, page: Page, width: number): HTMLCanvasElement {
  const [copy, ctx] = canvasFor(page, width);
  const { x, y, w } = page.paper;
  const shadow = 6;
  ctx.beginPath();
  ctx.rect(x, y, w + shadow, page.height - y);
  ctx.clip();
  ctx.drawImage(picture, 0, 0, page.width, page.height);
  // The envelope has a shadow above its edge.
  const [side, middle] = [page.pocket[0] - 14, page.pocket[1] - 14];
  polygon(ctx, palette.paper, x, side, page.width / 2, middle, x + w, side, x + w, page.height, x, page.height);
  return copy;
}

/** Draws such a paper where it belongs. It goes on a little further down than the picture shows. */
export function drawPaper(ctx: CanvasRenderingContext2D, paper: HTMLCanvasElement, page: Page): void {
  ctx.fillStyle = palette.paper;
  ctx.fillRect(page.paper.x, page.height - 2, page.paper.w, 400);
  ctx.drawImage(paper, 0, 0, page.width, page.height);
}

const mix = (from: number, to: number, share: number) => from + (to - from) * share;

/** A page on its way from one size to the other. */
export function between(from: Page, to: Page, share: number): Page {
  return {
    ...to,
    height: mix(from.height, to.height, share),
    paper: { ...to.paper, y: mix(from.paper.y, to.paper.y, share) },
    pocket: [mix(from.pocket[0], to.pocket[0], share), mix(from.pocket[1], to.pocket[1], share)],
  };
}
