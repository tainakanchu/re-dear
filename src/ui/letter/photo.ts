import { imageSize } from "../../art/letter.ts";

/** Decodes a photo and scales it down to what the largest image can show. It never leaves the browser. */
export async function readPhoto(file: Blob): Promise<ImageBitmap> {
  const full = await createImageBitmap(file);
  const { width, height } = imageSize("story");
  const scale = Math.max(width / full.width, height / full.height);
  if (scale >= 1) return full;
  const small = await createImageBitmap(full, {
    resizeWidth: Math.round(full.width * scale),
    resizeHeight: Math.round(full.height * scale),
    resizeQuality: "high",
  });
  full.close();
  return small;
}
