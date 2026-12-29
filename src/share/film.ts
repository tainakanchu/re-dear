/** Makes a video file of a letter, in the browser. */
import { createFilm, loadFilmFonts } from "../art/film.ts";
import { imageSize, type LetterOptions } from "../art/letter.ts";
import { BITRATE, findCodec, FRAME_RATE } from "./h264.ts";
import { openMp4 } from "./mp4.ts";

export interface MadeFilm {
  /** An MP4 file without sound. */
  video: Blob;
  /** The finished letter, with which the film ends. */
  still: Blob;
}

export interface MakeFilmOptions {
  signal: AbortSignal;
  /** Told how much of the film is done, 0 to 1; first when its lettering is there. */
  onProgress: (done: number) => void;
}

/** Long work gives way to the page this often, in milliseconds. */
const BREATHE_AFTER = 16;
const breathe = () => new Promise<void>((resolve) => setTimeout(resolve));

const jpeg = (canvas: HTMLCanvasElement): Promise<Blob> =>
  new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("No picture"))), "image/jpeg", 0.9),
  );

/** Rejects when the browser cannot do it, and at once with the reason of the signal, even if nothing else answers. */
export async function makeFilm(options: LetterOptions, { signal, onProgress }: MakeFilmOptions): Promise<MadeFilm> {
  signal.throwIfAborted();
  const stopped = new Promise<never>((_, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason), { once: true });
  });
  const orStop = <T>(answer: Promise<T>): Promise<T> => Promise.race([answer, stopped]);

  const [codec] = await orStop(Promise.all([findCodec(), loadFilmFonts(options)]));
  if (!codec) throw new Error("This browser cannot write H.264 video");
  onProgress(0);
  await orStop(breathe());

  const film = createFilm(options);
  const canvas = Object.assign(document.createElement("canvas"), imageSize("story"));
  try {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("No canvas");
    const still = await orStop(jpeg(film.still));
    const mp4 = await orStop(openMp4(canvas, { codec, frameRate: FRAME_RATE, bitrate: BITRATE }));
    try {
      const frames = Math.round(film.duration * FRAME_RATE);
      let rested = performance.now();
      for (let frame = 0; frame < frames; frame++) {
        film.drawFrame(ctx, frame / FRAME_RATE);
        await orStop(mp4.addFrame());
        onProgress((frame + 1) / frames);
        if (performance.now() - rested < BREATHE_AFTER) continue;
        await orStop(breathe());
        rested = performance.now();
      }
      return { video: await orStop(mp4.finish()), still };
    } catch (error) {
      // Not waited for: what is stuck may never answer.
      mp4.cancel().catch(() => {});
      throw error;
    }
  } finally {
    film.release();
    // Some phones are slow to give the memory of a canvas back.
    canvas.width = canvas.height = 0;
  }
}
