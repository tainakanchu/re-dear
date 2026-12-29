import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Font } from "../../../src/art/fonts.ts";

/** A page whose fonts load, fail or never answer, and whose first families lack the characters of `gaps`. */
function page(load: (font: string, text: string) => Promise<unknown[]>, { linked = true, gaps = "" } = {}) {
  const added: { href: string; addEventListener: (type: string, done: () => void) => void }[] = [];
  const measureText = vi.fn(function (this: { font: string }, char: string) {
    const substitute = this.font.endsWith("px sans-serif") || gaps.includes(char);
    return { width: 100, actualBoundingBoxLeft: 0, actualBoundingBoxRight: substitute ? 90 : 96, actualBoundingBoxAscent: 80, actualBoundingBoxDescent: 9 };
  });
  vi.stubGlobal("document", {
    querySelectorAll: () => (linked ? [{ href: "https://fonts.googleapis.com/css2?family=Iansui", sheet: {} }] : []),
    createElement: (tag: string) =>
      tag === "canvas"
        ? { getContext: () => ({ font: "", measureText }) }
        : { addEventListener: (type: string, done: () => void) => void (type === "load" && queueMicrotask(done)) },
    head: { append: (link: (typeof added)[number]) => void added.push(link) },
    fonts: { load: vi.fn(load) },
  });
  return { added, measureText };
}

/** What the page has loaded: weight, first two families and text. */
const asked = () =>
  vi.mocked(document.fonts.load).mock.calls.map(([font, text]) => {
    const [, weight, families] = /^(\d+) \d+px (.+)$/.exec(font)!;
    return [weight, families!.replaceAll('"', "").split(", ").slice(0, 2).join(" + "), text].join(" | ");
  });

const texts = (fonts: { hand: Font; bold: Font }) => new Map<Font, string>([[fonts.hand, "謝謝"], [fonts.bold, "高雄"]]);

describe("ensureFonts", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => vi.unstubAllGlobals());

  it("loads the letters of each font", async () => {
    page(async () => [{}]);
    const { ensureFonts, fonts } = await import("../../../src/art/fonts.ts");
    expect(await ensureFonts(texts(fonts))).toBe(true);
    expect(asked()).toEqual(["400 | Iansui | 謝謝", "700 | Noto Serif TC | 高雄"]);
  });

  it("turns to the Japanese sister of a font for what the font lacks, and for nothing else", async () => {
    const { measureText } = page(async () => [{}], { gaps: "粂桜　" });
    const { ensureFonts, fonts } = await import("../../../src/art/fonts.ts");
    const typed = new Map<Font, string>([[fonts.hand, "粂田　桜 桜"], [fonts.bold, "桜の夜"]]);
    expect(await ensureFonts(typed)).toBe(true);
    expect(asked().sort()).toEqual([
      "400 | Iansui + Klee One | 粂桜",
      "400 | Iansui | 粂田　桜 桜",
      "700 | Noto Serif TC + Noto Serif JP | 桜",
      "700 | Noto Serif TC | 桜の夜",
    ]);
    // Every change of the letter comes through here: no character is measured again.
    const measured = measureText.mock.calls.length;
    await ensureFonts(typed);
    expect(measureText).toHaveBeenCalledTimes(measured);
  });

  it("reports a font of the second choice that fails", async () => {
    page(async (font) => (font.includes("Klee One") ? Promise.reject(new Error("offline")) : [{}]), { gaps: "粂" });
    const { ensureFonts, fonts } = await import("../../../src/art/fonts.ts");
    expect(await ensureFonts(new Map([[fonts.hand, "粂"]]))).toBe(false);
  });

  it("asks for the same stylesheet as the page, and never tells it what somebody typed", async () => {
    const { FONTS_HREF } = await import("../../../src/art/fonts.ts");
    expect(readFileSync(new URL("../../../index.html", import.meta.url), "utf8")).toContain(`href="${FONTS_HREF}"`);
    expect(FONTS_HREF).not.toContain("text=");
  });

  it("adds the stylesheet when the page has none", async () => {
    const { added } = page(async () => [{}], { linked: false });
    const { ensureFonts, fonts, FONTS_HREF } = await import("../../../src/art/fonts.ts");
    expect(await ensureFonts(texts(fonts))).toBe(true);
    expect(added.map(({ href }) => href)).toEqual([FONTS_HREF]);
    await ensureFonts(texts(fonts));
    expect(added).toHaveLength(1);
  });

  it("goes on when a font fails, is unknown or never answers", async () => {
    const answers = [() => Promise.reject(new Error("offline")), async () => [], () => new Promise<never>(() => {})];
    for (const answer of answers) {
      vi.resetModules();
      page(answer);
      const { ensureFonts, fonts } = await import("../../../src/art/fonts.ts");
      expect(await ensureFonts(texts(fonts), 20)).toBe(false);
    }
  });
});
