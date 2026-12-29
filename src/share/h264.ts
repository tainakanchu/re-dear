/** Whether and how this browser can write H.264 video, the kind that every phone and Instagram can read. */
import { imageSize } from "../art/letter.ts";

export const FRAME_RATE = 30;
/** Bits per second. Instagram compresses again, so what it gets should be good. */
export const BITRATE = 9_000_000;

/**
 * High, Main and Baseline profile at level 4, the lowest one for pictures of this size. A few encoders only answer to
 * the plain Baseline string and set the level themselves.
 */
const CODECS = ["avc1.640028", "avc1.4d0028", "avc1.42e028", "avc1.42001f"];

export async function findCodec(): Promise<string | undefined> {
  if (typeof VideoEncoder === "undefined") return undefined;
  for (const codec of CODECS) {
    const config = { codec, ...imageSize("story"), framerate: FRAME_RATE, bitrate: BITRATE };
    const support = await VideoEncoder.isConfigSupported(config).catch(() => null);
    if (support?.supported) return codec;
  }
  return undefined;
}

/** Ask this before offering a film. */
export const canMakeFilm = async (): Promise<boolean> => (await findCodec()) !== undefined;
