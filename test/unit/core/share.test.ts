import { afterEach, describe, expect, it, vi } from "vitest";
import type { SelectionItem } from "../../../src/lib/picker.ts";
import { buildCaption, CAPTION_LIMIT } from "../../../src/share/caption.ts";
import { canShareImage, copyText, isInsideApp, saveImage, shareImage } from "../../../src/share/image.ts";

const item = (date: string, extra: Partial<SelectionItem> = {}): SelectionItem => ({
  id: date,
  date,
  city: "高雄",
  name: "In Mind",
  ...extra,
});

describe("caption", () => {
  it("has a thank-you, a line per show and two hashtags", () => {
    const items = [item("2018-03-17"), item("2019-03-02", { city: "", name: "#1 校園場" })];
    expect(buildCaption(items)).toBe(
      "謝謝甜約翰，陪我們走過最初的十年。下一個十年，也請多多指教。\n\n2018.03.17 高雄 In Mind\n2019.03.02 # 1 校園場\n\n#甜約翰 #SweetJohn",
    );
  });

  it("names the shows somebody could not go to apart from the others", () => {
    const missed = [item("2022-04-09", { city: "台北", name: "Search by a Kiss" })];
    expect(buildCaption([item("2018-03-17")], missed).split("\n\n").slice(1)).toEqual([
      "2018.03.17 高雄 In Mind",
      "也留個位子給沒去到的：\n2022.04.09 台北 Search by a Kiss",
      "#甜約翰 #SweetJohn",
    ]);
  });

  it("lists cities per year, without counts, when the list is too long", () => {
    const items = Array.from({ length: 200 }, (_, i) =>
      item(i < 80 ? "2023-01-01" : "2018-03-17", { city: i % 2 ? "高雄" : "台北" }),
    );
    expect(buildCaption(items).split("\n\n")[1]).toBe("2018 台北、高雄\n2023 台北、高雄");
  });

  it("drops to the years alone when even the cities do not fit", () => {
    const items = Array.from({ length: 300 }, (_, i) => item("2018-03-17", { city: `city-${i}` }));
    const caption = buildCaption(items);
    expect(caption.length).toBeLessThanOrEqual(CAPTION_LIMIT);
    expect(caption.split("\n\n")[1]).toBe("2018");
  });

  it("keeps every line right up to the limit", () => {
    const length = (name: string) => buildCaption([item("2018-03-17", { name })]).length;
    const room = CAPTION_LIMIT - length("x") + 1;
    expect(length("x".repeat(room))).toBe(CAPTION_LIMIT);
    expect(length("x".repeat(room + 1))).toBeLessThan(200);
  });
});

const png = new Blob(["png"], { type: "image/png" });
const abort = () => Promise.reject(Object.assign(new Error("closed"), { name: "AbortError" }));
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X)";
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)";

function stubDownload() {
  const link = { href: "", download: "", click: vi.fn(), remove: vi.fn() };
  vi.stubGlobal("document", { createElement: () => link, body: { append: vi.fn() } });
  return link;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("share", () => {
  it("says where to go when the browser cannot share files", async () => {
    for (const [userAgent, maxTouchPoints, result] of [
      [IPHONE, 5, "save-first"],
      [MAC, 5, "save-first"],
      [MAC, 0, "open-on-phone"],
    ] as const) {
      for (const sharing of [{}, { share: vi.fn() }, { share: vi.fn(), canShare: () => false }]) {
        vi.stubGlobal("navigator", { userAgent, maxTouchPoints, ...sharing });
        expect(canShareImage()).toBe(false);
        expect(await shareImage(png, "a.png")).toBe(result);
      }
    }
  });

  it("shares the file and nothing else", async () => {
    const share = vi.fn((_: ShareData) => Promise.resolve());
    vi.stubGlobal("navigator", { share, canShare: () => true });
    expect(canShareImage()).toBe(true);
    const result = shareImage(png, "a.png");
    // The call has to happen inside the tap, so before anything is awaited.
    expect(share).toHaveBeenCalledTimes(1);
    expect(await result).toBe("shared");
    const sent = share.mock.calls[0]?.[0] ?? {};
    expect(Object.keys(sent)).toEqual(["files"]);
    expect([sent.files?.[0]?.name, sent.files?.[0]?.type]).toEqual(["a.png", "image/png"]);
  });

  it("knows a browser inside an Android app by its lack of sharing", () => {
    const android = "Mozilla/5.0 (Linux; Android 15; Pixel 9; wv) Line/15.0.0";
    for (const [navigator, inside] of [
      [{ userAgent: android }, true],
      [{ userAgent: android, share: vi.fn() }, false],
      [{ userAgent: IPHONE }, false],
      [{ userAgent: MAC }, false],
    ] as const) {
      vi.stubGlobal("navigator", navigator);
      expect(isInsideApp()).toBe(inside);
    }
  });

  it("forgives a second tap while the sheet is opening, and only then", async () => {
    vi.resetModules();
    const { shareImage } = await import("../../../src/share/image.ts");
    let now = 10_000;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    const busy = () => Promise.reject(Object.assign(new Error("already"), { name: "InvalidStateError" }));
    const share = vi.fn<() => Promise<void>>().mockImplementationOnce(() => new Promise(() => {})).mockImplementation(busy);
    vi.stubGlobal("navigator", { share, canShare: () => true });
    void shareImage(png, "a.png");
    now += 250;
    expect(await shareImage(png, "a.png")).toBe("cancelled");
    now += 4000;
    expect(await shareImage(png, "a.png")).toBe("failed");
    vi.mocked(performance.now).mockRestore();
  });

  it("tells a closed sheet from a failure", async () => {
    vi.stubGlobal("navigator", { share: abort, canShare: () => true });
    expect(await shareImage(png, "a.png")).toBe("cancelled");
    vi.stubGlobal("navigator", { share: () => Promise.reject(new Error("no")), canShare: () => true });
    expect(await shareImage(png, "a.png")).toBe("failed");
  });
});

describe("save", () => {
  it("hands the picture to the browser as a download", () => {
    vi.useFakeTimers();
    const revoke = vi.spyOn(URL, "revokeObjectURL");
    const link = stubDownload();
    expect(saveImage(png, "a.png")).toBe("download");
    expect([link.download, link.click.mock.calls.length]).toEqual(["a.png", 1]);
    expect(link.href).toMatch(/^blob:/);
    vi.runAllTimers();
    expect(revoke).toHaveBeenCalledTimes(1);
    revoke.mockRestore();
  });

  it("reports a failure", () => {
    vi.stubGlobal("document", {
      createElement: () => {
        throw new Error("no");
      },
    });
    expect(saveImage(png, "a.png")).toBe("failed");
  });
});

describe("copy", () => {
  it("says whether the text reached the clipboard", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    expect(await copyText("hi")).toBe("copied");
    expect(writeText).toHaveBeenCalledWith("hi");
    vi.stubGlobal("navigator", {});
    expect(await copyText("hi")).toBe("failed");
  });
});
