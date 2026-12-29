/** Writes the pictures of a canvas into an MP4 file. */
import { BufferTarget, CanvasSource, Mp4OutputFormat, Output, Quality } from "mediabunny";

export interface Mp4 {
  /** Adds what the canvas shows now. Resolves when the encoder is ready for more. */
  addFrame(): Promise<void>;
  finish(): Promise<Blob>;
  cancel(): Promise<void>;
}

export interface Mp4Options {
  /** Full H.264 codec string. */
  codec: string;
  frameRate: number;
  /** Bits per second. */
  bitrate: number;
}

export async function openMp4(canvas: HTMLCanvasElement, { codec, frameRate, bitrate }: Mp4Options): Promise<Mp4> {
  const target = new BufferTarget();
  // The index in front lets a player start before it has the whole file.
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target });
  const source = new CanvasSource(canvas, {
    codec: "avc",
    fullCodecString: codec,
    quality: new Quality({ bitrate }),
    keyFrameInterval: 1,
    latencyMode: "quality",
  });
  output.addVideoTrack(source, { frameRate });
  await output.start();
  let frames = 0;
  return {
    addFrame: () => source.add(frames++ / frameRate, 1 / frameRate),
    async finish() {
      await output.finalize();
      if (!target.buffer) throw new Error("The film is empty");
      return new Blob([target.buffer], { type: "video/mp4" });
    },
    cancel: () => output.cancel(),
  };
}
