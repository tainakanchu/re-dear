import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { LetterOptions } from "../../../src/art/letter.ts";
import { makeFilm, type MakeFilmOptions } from "../../../src/share/film.ts";
import { canMakeFilm } from "../../../src/share/h264.ts";
import { openMp4 } from "../../../src/share/mp4.ts";

const options: LetterOptions = { items: [], name: "", design: "stamps", size: "story", siteLabel: "" };
const never = new Promise<never>(() => {});

const paper = () => ({
  width: 1080,
  height: 1920,
  getContext: () => ({}),
  toBlob: (done: BlobCallback, type?: string) => done(new Blob(["still"], { type })),
});
const film = { duration: 2, drawFrame: vi.fn(), still: paper(), release: vi.fn() };
const mp4 = { addFrame: vi.fn(), finish: vi.fn(), cancel: vi.fn() };
vi.mock("../../../src/art/film.ts", () => ({ createFilm: () => film, loadFilmFonts: async () => true }));
vi.mock("../../../src/share/mp4.ts", () => ({ openMp4: vi.fn(async () => mp4) }));

const encoder = (supported: (codec: string) => boolean) => {
  const isConfigSupported = vi.fn(async (config: VideoEncoderConfig) => {
    if (config.codec === "avc1.640028") throw new TypeError("Unknown codec");
    return { supported: supported(config.codec), config };
  });
  vi.stubGlobal("VideoEncoder", { isConfigSupported });
  return isConfigSupported;
};

afterEach(() => vi.unstubAllGlobals());

describe("canMakeFilm", () => {
  it("says no where the browser cannot write videos", async () => {
    expect(await canMakeFilm()).toBe(false);
    encoder(() => false);
    expect(await canMakeFilm()).toBe(false);
  });

  it("tries the next profile when one is unknown, at the size of a story", async () => {
    const asked = encoder((codec) => codec === "avc1.4d0028");
    expect(await canMakeFilm()).toBe(true);
    expect(asked.mock.calls.map(([{ codec }]) => codec)).toEqual(["avc1.640028", "avc1.4d0028"]);
    expect(asked.mock.lastCall![0]).toMatchObject({ width: 1080, height: 1920, framerate: 30 });
  });
});

describe("makeFilm", () => {
  const canvases: ReturnType<typeof paper>[] = [];
  const make = (more: Partial<MakeFilmOptions> = {}) =>
    makeFilm(options, { signal: new AbortController().signal, onProgress: () => {}, ...more });

  beforeEach(() => {
    vi.clearAllMocks();
    canvases.length = 0;
    encoder(() => true);
    vi.stubGlobal("document", { createElement: () => canvases[canvases.push(paper()) - 1] });
    mp4.addFrame.mockResolvedValue(undefined);
    mp4.finish.mockResolvedValue(new Blob(["film"], { type: "video/mp4" }));
    mp4.cancel.mockResolvedValue(undefined);
  });

  const expectAllGivenBack = () => {
    expect(film.release).toHaveBeenCalledOnce();
    expect(canvases.map(({ width, height }) => [width, height])).toEqual([[0, 0]]);
  };

  it("writes every picture of the film and tells how far it is", async () => {
    const told: number[] = [];
    const { video, still } = await make({ onProgress: (done) => told.push(done) });
    expect(film.drawFrame.mock.calls.map(([, seconds]) => seconds)).toEqual(Array.from({ length: 60 }, (_, i) => i / 30));
    expect(mp4.addFrame).toHaveBeenCalledTimes(60);
    expect(told).toEqual([0, ...Array.from({ length: 60 }, (_, i) => (i + 1) / 60)]);
    expect([video.type, still.type]).toEqual(["video/mp4", "image/jpeg"]);
    expect(vi.mocked(openMp4).mock.lastCall![1]).toMatchObject({ codec: "avc1.4d0028" });
    expectAllGivenBack();
  });

  it("can be called off while the encoder does not answer, not even to that", async () => {
    mp4.addFrame.mockReturnValue(never);
    mp4.cancel.mockReturnValue(never);
    const controller = new AbortController();
    const made = make({ signal: controller.signal });
    await vi.waitFor(() => expect(mp4.addFrame).toHaveBeenCalled());
    controller.abort(new Error("Never mind"));
    await expect(made).rejects.toThrow("Never mind");
    expect(mp4.cancel).toHaveBeenCalledOnce();
    expectAllGivenBack();
  });

  it("gives everything back when the encoder breaks", async () => {
    mp4.addFrame.mockRejectedValueOnce(new Error("Out of memory"));
    await expect(make()).rejects.toThrow("Out of memory");
    expect(mp4.cancel).toHaveBeenCalledOnce();
    expectAllGivenBack();
  });

  it("does not begin when it was called off before, or cannot be done", async () => {
    await expect(make({ signal: AbortSignal.abort(new Error("Never mind")) })).rejects.toThrow("Never mind");
    encoder(() => false);
    await expect(make()).rejects.toThrow("H.264");
    expect(canvases).toEqual([]);
  });
});
