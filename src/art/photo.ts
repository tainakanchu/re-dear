/** Turns the visitor's photo black and white, in the browser. */

/** Part of a photo that fills a frame without distortion; from the upper half, where faces are. */
export function coverCrop(photo: { width: number; height: number }, width: number, height: number) {
  const scale = Math.max(width / photo.width, height / photo.height);
  const w = width / scale;
  const h = height / scale;
  return { x: (photo.width - w) / 2, y: (photo.height - h) * 0.32, w, h };
}

/**
 * Brightness to grey. The range the photo uses is stretched, within reason, because concert photos are dark;
 * black stays as soft as the ink of the letter.
 */
export function toneCurve(histogram: ArrayLike<number>): Uint8ClampedArray {
  let total = 0;
  for (let i = 0; i < 256; i++) total += histogram[i] ?? 0;
  const at = (share: number) => {
    let seen = 0;
    for (let i = 0; i < 256; i++) {
      seen += histogram[i] ?? 0;
      if (seen >= total * share) return i;
    }
    return 255;
  };
  const low = Math.min(at(0.01), 60);
  const high = Math.max(at(0.99), 150, low + 90);
  return Uint8ClampedArray.from({ length: 256 }, (_, i) => {
    const t = Math.min(1, Math.max(0, (i - low) / (high - low)));
    const soft = t * t * (3 - 2 * t) * 0.35 + t * 0.65;
    return 38 + soft * 214;
  });
}

const cache = new WeakMap<ImageBitmap, HTMLCanvasElement>();

export function blackAndWhite(photo: ImageBitmap, width: number, height: number): HTMLCanvasElement {
  const known = cache.get(photo);
  if (known?.width === width && known.height === height) return known;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return canvas;
  const { x, y, w, h } = coverCrop(photo, width, height);
  ctx.drawImage(photo, x, y, w, h, 0, 0, width, height);
  const image = ctx.getImageData(0, 0, width, height);
  const { data } = image;
  const histogram = new Uint32Array(256);
  for (let i = 0; i < data.length; i += 4) {
    const grey = Math.round(data[i]! * 0.299 + data[i + 1]! * 0.587 + data[i + 2]! * 0.114);
    data[i] = grey;
    histogram[grey]!++;
  }
  const curve = toneCurve(histogram);
  for (let i = 0; i < data.length; i += 4) {
    const grey = curve[data[i]!]!;
    data[i] = data[i + 1] = data[i + 2] = grey;
    data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  cache.set(photo, canvas);
  return canvas;
}
