import { afterEach, describe, expect, it, vi } from "vitest";
import type { SelectionItem } from "../../../src/lib/picker.ts";
import { buildCaption, CAPTION_LIMIT } from "../../../src/share/caption.ts";
import { canShareImage, copyText, saveImage, shareImage } from "../../../src/share/image.ts";

const item = (date: string, extra: Partial<SelectionItem> = {}): SelectionItem => ({
  id: date,
  date,
  city: "高雄",
  place: "LIVE WAREHOUSE",
  ...extra,
});

describe("caption", () => {
  it("has a thank-you, a line per show and two hashtags", () => {
    const items = [item("2018-03-17"), item("2019-03-02", { city: "", place: "#1 校園場" })];
    expect(buildCaption(items)).toBe(
      "謝謝甜約翰，陪我們走過最初的十年。\n\n2018.3.17 高雄 LIVE WAREHOUSE\n2019.3.2 # 1 校園場\n\n#甜約翰 #SweetJohn",
    );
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
    const length = (place: string) => buildCaption([item("2018-03-17", { place })]).length;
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

  it("tells a closed sheet from a failure", async () => {
    vi.stubGlobal("navigator", { share: abort, canShare: () => true });
    expect(await shareImage(png, "a.png")).toBe("cancelled");
    vi.stubGlobal("navigator", { share: () => Promise.reject(new Error("no")), canShare: () => true });
    expect(await shareImage(png, "a.png")).toBe("failed");
  });
});

describe("save", () => {
  it("uses the claude.ai download when there is one", async () => {
    const save = vi.fn(() => Promise.resolve());
    vi.stubGlobal("window", { claude: { use: () => Promise.resolve({ save }) } });
    expect(await saveImage(png, "a.png")).toBe("saved");
    expect(save).toHaveBeenCalledWith({ filename: "a.png", data: png });
    vi.stubGlobal("window", { claude: { use: () => Promise.resolve({ save: abort }) } });
    expect(await saveImage(png, "a.png")).toBe("cancelled");
  });

  it("falls back to a download link", async () => {
    vi.useFakeTimers();
    const revoke = vi.spyOn(URL, "revokeObjectURL");
    for (const window of [{}, { claude: { use: () => Promise.resolve(null) } }]) {
      vi.stubGlobal("window", window);
      const link = stubDownload();
      expect(await saveImage(png, "a.png")).toBe("download");
      expect([link.download, link.click.mock.calls.length]).toEqual(["a.png", 1]);
      expect(link.href).toMatch(/^blob:/);
    }
    vi.runAllTimers();
    expect(revoke).toHaveBeenCalledTimes(2);
    revoke.mockRestore();
  });

  it("reports a failure", async () => {
    vi.stubGlobal("window", { claude: { use: () => Promise.reject(new Error("no")) } });
    expect(await saveImage(png, "a.png")).toBe("failed");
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
