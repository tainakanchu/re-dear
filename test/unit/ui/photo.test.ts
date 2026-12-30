import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readPhoto } from "../../../src/ui/letter/photo.ts";

/** Width and height of the picture in a file; null when there is none in it. */
let picture: [width: number, height: number] | null = null;

/** An image that loads whatever the test has put into the file. */
class Loading {
  onload = () => {};
  onerror = () => {};
  naturalWidth = picture?.[0] ?? 0;
  naturalHeight = picture?.[1] ?? 0;
  set src(_: string) {
    queueMicrotask(() => (picture ? this.onload() : this.onerror()));
  }
}

const revoke = vi.spyOn(URL, "revokeObjectURL");
const drawImage = vi.fn();

beforeEach(() => {
  revoke.mockClear();
  drawImage.mockClear();
  vi.stubGlobal("Image", Loading);
  vi.stubGlobal("document", { createElement: () => ({ getContext: () => ({ drawImage }) }) });
  vi.stubGlobal("createImageBitmap", async ({ width, height }: HTMLCanvasElement) => ({ width, height }));
});
afterEach(() => vi.unstubAllGlobals());

const read = (size: typeof picture) => {
  picture = size;
  return readPhoto(new Blob(["photo"]));
};

describe("a photo for the cover", () => {
  it("still fills the largest image, and is no larger than that", async () => {
    expect(await read([4032, 3024])).toEqual({ width: 2560, height: 1920 });
    expect(await read([3024, 4032])).toEqual({ width: 1440, height: 1920 });
    expect(drawImage).toHaveBeenLastCalledWith(expect.any(Loading), 0, 0, 1440, 1920);
  });

  it("fits a canvas of an older iPhone, however wide it is", async () => {
    const { width, height } = await read([20000, 3000]);
    expect(width * height).toBeLessThan(4096 * 4096);
    expect(width / height).toBeCloseTo(20000 / 3000, 1);
  });

  it("is never scaled up", async () => {
    expect(await read([600, 800])).toEqual({ width: 600, height: 800 });
  });

  it("is refused when the file is no picture, and the file is let go", async () => {
    await expect(read(null)).rejects.toThrow("No picture");
    expect(revoke).toHaveBeenCalledOnce();
  });
});
