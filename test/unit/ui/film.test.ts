import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MadeFilm, MakeFilmOptions } from "../../../src/share/film.ts";
import { dropFilm, filming, isMeant, leaveFilm, saveFilm, shareFilm, startFilm } from "../../../src/ui/letter/film.ts";
import { letter, type Letter } from "../../../src/ui/letter/letter.ts";
import { makeFilm } from "../../../src/ui/letter/studio.ts";

vi.mock("../../../src/ui/letter/letter.ts", async () => {
  const { createValue } = await import("../../../src/ui/value.ts");
  return { letter: createValue({ options: { items: [], missed: [], name: "小安", design: "stamps", size: "story" } }) };
});
vi.mock("../../../src/ui/letter/studio.ts", () => ({ makeFilm: vi.fn(), FilmView: () => null }));

const made: MadeFilm = { video: new Blob(["film"]), still: new Blob(["still"]) };

/** A maker that does what the test tells it. */
function maker() {
  let resolve: (made: MadeFilm) => void = () => {};
  let reject: (reason: Error) => void = () => {};
  vi.mocked(makeFilm).mockReturnValueOnce(new Promise((...ways) => ([resolve, reject] = ways)));
  const asked = (): MakeFilmOptions => vi.mocked(makeFilm).mock.lastCall![1];
  return { resolve: () => resolve(made), reject, signal: () => asked().signal, progress: (done: number) => asked().onProgress(done) };
}

const begun = () => vi.waitFor(() => expect(makeFilm).toHaveBeenCalled());

function change(options: Partial<Letter["options"]>): void {
  const current = letter.get();
  letter.set({ ...current, options: { ...current.options, ...options } });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("document", { hidden: false });
});
afterEach(() => {
  dropFilm();
  change({ name: "小安", size: "story", missed: [] });
  vi.mocked(makeFilm).mockReset();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("a film of the letter", () => {
  it("goes from the tap to the finished file", async () => {
    const { resolve, progress } = maker();
    const started = startFilm();
    expect(filming.get()).toMatchObject({ stage: "making", done: 0, View: null });
    await begun();
    progress(0);
    expect(filming.get()).toMatchObject({ stage: "making", done: 0, View: expect.any(Function) });
    progress(0.4);
    expect(filming.get()).toMatchObject({ stage: "making", done: 0.4 });
    resolve();
    await started;
    const ready = filming.get();
    if (ready.stage !== "ready") throw new Error(ready.stage);
    expect([ready.video.name, ready.video.type, ready.still]).toEqual(["re-dear.mp4", "video/mp4", made.still]);
  });

  it("can be called off, and what still comes is ignored", async () => {
    const { resolve, signal, progress } = maker();
    const started = startFilm();
    await begun();
    dropFilm();
    expect(signal().aborted).toBe(true);
    progress(0.5);
    resolve();
    await started;
    expect(filming.get()).toEqual({ stage: "none", failed: false });
  });

  it("goes when the letter changes, but not when only its fonts arrive", async () => {
    maker().resolve();
    await startFilm();
    // The letter is drawn again.
    change({});
    expect(filming.get().stage).toBe("ready");
    change({ name: "小" });
    expect(filming.get().stage).toBe("none");

    const { signal } = maker();
    void startFilm();
    await vi.waitFor(() => expect(makeFilm).toHaveBeenCalledTimes(2));
    change({ size: "feed" });
    expect(signal().aborted).toBe(true);
    expect(filming.get()).toEqual({ stage: "none", failed: false });
  });

  it("goes when a place on the letter is kept for a show", async () => {
    maker().resolve();
    await startFilm();
    change({ missed: [{ id: "a", date: "2019-04-11", city: "花蓮", name: "Bubble Logic" }] });
    expect(filming.get().stage).toBe("none");
  });

  it("can fail, which is forgotten as soon as somebody leaves or tries again", async () => {
    maker().reject(new Error("Out of memory"));
    await startFilm();
    expect(filming.get()).toEqual({ stage: "none", failed: true });
    leaveFilm();
    expect(filming.get()).toEqual({ stage: "none", failed: false });
  });

  it("gives up on a phone that is stuck, but not on one that was put away", async () => {
    const { signal, progress } = maker();
    void startFilm();
    await begun();
    vi.stubGlobal("document", { hidden: true });
    vi.advanceTimersByTime(600_000);
    vi.stubGlobal("document", { hidden: false });
    vi.advanceTimersByTime(15_000);
    progress(0.1);
    vi.advanceTimersByTime(15_000);
    expect(filming.get().stage).toBe("making");
    vi.advanceTimersByTime(10_000);
    expect(filming.get()).toEqual({ stage: "none", failed: true });
    expect(signal().aborted).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("stops when somebody leaves, and is kept when it is ready", async () => {
    const { signal } = maker();
    void startFilm();
    await begun();
    leaveFilm();
    expect(signal().aborted).toBe(true);
    expect(filming.get().stage).toBe("none");
    maker().resolve();
    await startFilm();
    leaveFilm();
    expect(filming.get().stage).toBe("ready");
  });

  it("knows whether it can be shared or only saved", async () => {
    for (const shareable of [true, false]) {
      vi.stubGlobal("navigator", { share: () => {}, canShare: () => shareable });
      maker().resolve();
      await startFilm();
      expect(filming.get()).toMatchObject({ stage: "ready", shareable });
    }
  });

  it("is sent as the finished file and nothing else", async () => {
    const share = vi.fn((_: ShareData) => Promise.resolve());
    vi.stubGlobal("navigator", { share, canShare: () => true });
    await shareFilm();
    expect(share).not.toHaveBeenCalled();

    maker().resolve();
    await startFilm();
    const shared = shareFilm();
    // Before anything is awaited: later the browser would not take it for the tap any more.
    expect(share).toHaveBeenCalledOnce();
    await shared;
    const data = share.mock.lastCall![0];
    expect(Object.keys(data)).toEqual(["files"]);
    expect(data.files!.map(({ name, type }) => [name, type])).toEqual([["re-dear.mp4", "video/mp4"]]);
    expect(filming.get()).toMatchObject({ stage: "ready", shared: "shared" });
  });

  it("does not come back when it was dropped while it was sent", async () => {
    let close = () => {};
    vi.stubGlobal("navigator", { share: () => new Promise<void>((resolve) => (close = resolve)), canShare: () => true });
    maker().resolve();
    await startFilm();
    const shared = shareFilm();
    dropFilm();
    close();
    await shared;
    expect(filming.get().stage).toBe("none");
  });

  it("is saved under its name, and a failure is told", async () => {
    const link = { download: "", click: vi.fn(), remove: vi.fn() };
    vi.stubGlobal("document", { hidden: false, createElement: () => link, body: { append: vi.fn() } });
    maker().resolve();
    await startFilm();
    saveFilm();
    expect([link.download, link.click.mock.calls.length]).toEqual(["re-dear.mp4", 1]);
    expect(filming.get()).toMatchObject({ stage: "ready", saved: "download", shared: null });
    vi.stubGlobal("document", { hidden: false });
    saveFilm();
    expect(filming.get()).toMatchObject({ stage: "ready", saved: "failed", shared: null });
  });
});

describe("a tap", () => {
  // One clock for all of these tests: like that of a page, it never goes back.
  let now = 10_000_000;
  const later = () => (now += 1000);
  beforeEach(() => void vi.spyOn(performance, "now").mockImplementation(() => now));
  afterEach(() => vi.mocked(performance.now).mockRestore());

  /** Which buttons take a tap that comes so many ms from now. */
  const taken = (after = 0) => (["large", "row"] as const).filter((button) => isMeant(button, { timeStamp: now + after }));

  it("counts at once, but not right after the button has changed what it does", async () => {
    later();
    expect(taken()).toEqual(["large", "row"]);
    const { resolve, progress } = maker();
    const started = startFilm();
    // The second one of a double tap must not call it off. The large button goes on sending the picture.
    expect([taken(), taken(300), taken(600)]).toEqual([["large"], ["large"], ["large", "row"]]);
    await begun();
    later();
    progress(0.5);
    expect(taken()).toEqual(["large", "row"]);
    resolve();
    await started;
    // Aimed at the picture, or at calling it off, while the film was coming; perhaps even before it came.
    expect([taken(-50), taken(), taken(300), taken(600)]).toEqual([[], [], [], ["large", "row"]]);
    later();
    dropFilm();
    expect([taken(), taken(600)]).toEqual([[], ["large", "row"]]);
  });

  it("on the large button always counts when the film has failed", async () => {
    later();
    maker().reject(new Error("Out of memory"));
    await startFilm();
    expect(taken()).toEqual(["large"]);
  });
});

describe("the offer of a film", () => {
  const ANDROID = "Mozilla/5.0 (Linux; Android 15; Pixel 9)";
  const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X)";
  const COMPUTER = "Mozilla/5.0 (X11; Linux x86_64)";
  const sharing = { share: () => {}, canShare: () => true };

  it.each([
    ["a phone that shares files", { userAgent: ANDROID, ...sharing }, true],
    ["a computer that only saves them", { userAgent: COMPUTER }, true],
    ["an Android browser that only saves them", { userAgent: ANDROID, share: () => {} }, true],
    ["a browser inside an Android app", { userAgent: ANDROID }, false],
    ["a browser inside an iPhone app", { userAgent: IPHONE }, false],
  ])("%s", async (_, navigator, offered) => {
    vi.resetModules();
    vi.stubGlobal("navigator", navigator);
    vi.stubGlobal("VideoEncoder", { isConfigSupported: async () => ({ supported: true }) });
    const { filmable } = await import("../../../src/ui/letter/film.ts");
    for (let i = 0; i < 20; i++) await null;
    expect(filmable.get()).toBe(offered);
  });
});
