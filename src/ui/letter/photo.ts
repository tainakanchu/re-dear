import { imageSize } from "../../art/letter.ts";

/** Rejects when the file is no picture. Without decode(), which unpacks all of its pixels, far more than are needed. */
const load = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("No picture"));
    image.src = url;
  });

/**
 * Decodes a photo and scales it down to what the largest image can show. It never leaves the browser.
 * Drawn on a canvas, because createImageBitmap gets upright photos wrong: Safari before version 16.4 leaves them on
 * their side, and Chrome before version 131 squeezes them while scaling.
 */
export async function readPhoto(file: Blob): Promise<ImageBitmap> {
  const url = URL.createObjectURL(file);
  const image = await load(url).finally(() => URL.revokeObjectURL(url));
  const { naturalWidth, naturalHeight } = image;
  const { width, height } = imageSize("story");
  // iPhones before iOS 18 have no canvas for a very wide panorama at its full height.
  const scale = Math.min(1, Math.max(width / naturalWidth, height / naturalHeight), 8192 / Math.max(naturalWidth, naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(naturalWidth * scale);
  canvas.height = Math.round(naturalHeight * scale);
  // Keeps it out of the graphics memory, which Android may empty while the page is in the background. Safari keeps the
  // bitmap there all the same.
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("No canvas");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  return createImageBitmap(canvas);
}
