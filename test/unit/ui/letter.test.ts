import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** What a phone does with the one canvas that all pictures are made on. */
let lost = false;
const picture = new Blob(["picture"]);
const canvas: Partial<HTMLCanvasElement> = {
  getContext: () => ({ isContextLost: () => lost }) as never,
  toBlob: (done) => done(picture),
};

vi.stubGlobal("window", new EventTarget());
vi.stubGlobal("document", { createElement: () => canvas });
vi.mock("../../../src/art/letter.ts", async (original) => ({
  ...(await original<object>()),
  loadLetterFonts: async () => {},
  renderLetter: () => {},
}));
const { store } = await import("../../../src/state/index.ts");
const { hidePage, letter, letterOnPage } = await import("../../../src/ui/letter/letter.ts");

const names = () => [letter.get().options.name, letterOnPage.get().options.name];

afterEach(() => {
  hidePage(false);
  store.clear();
});

describe("the letter behind the open sheet", () => {
  it("stays as it is until the page can be seen again", () => {
    store.setName("小安");
    expect(names()).toEqual(["小安", "小安"]);
    hidePage(true);
    store.setName("小安和阿哲");
    expect(names()).toEqual(["小安和阿哲", "小安"]);
    hidePage(false);
    expect(names()).toEqual(["小安和阿哲", "小安和阿哲"]);
  });
});

describe("the picture that is kept ready", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => {
    lost = false;
    vi.useRealTimers();
  });

  const restore = async () => {
    lost = false;
    canvas.oncontextrestored?.call(canvas as HTMLCanvasElement, new Event("contextrestored"));
    await vi.advanceTimersByTimeAsync(2000);
  };

  it("is never the empty one that is left when the phone has taken the canvas away", async () => {
    lost = true;
    store.toggle("2016-11-13-taipei");
    await vi.advanceTimersByTimeAsync(2000);
    expect(letter.get()).toMatchObject({ png: null, failed: false });
    await restore();
    expect(letter.get().png).toBe(picture);
  });

  it("stays when it was finished before", async () => {
    store.toggle("2016-11-13-taipei");
    await vi.advanceTimersByTimeAsync(2000);
    const before = letter.get();
    expect(before.png).toBe(picture);
    await restore();
    expect(letter.get()).toBe(before);
  });
});
