import { describe, expect, it } from "vitest";
import { balance, shorten, wrap } from "../../../src/art/typeset.ts";
import { widthOf } from "./fixtures.ts";

const ems = (text: string) => widthOf(text, 1);

describe("wrap", () => {
  it("breaks between characters and keeps words whole", () => {
    expect(wrap("謝謝你們一直唱到現在", 5, ems)).toEqual(["謝謝你們一", "直唱到現在"]);
    expect(wrap("在 LIVE WAREHOUSE 見", 6, ems)).toEqual(["在 LIVE", "WAREHOUSE", "見"]);
    expect(wrap("", 5, ems)).toEqual([]);
  });

  it("starts no line with a closing mark and ends none with an opening one", () => {
    expect(wrap("十年前的那封信，我收到了。", 7, ems)).toEqual(["十年前的那封", "信，我收到了。"]);
    expect(wrap("我說「下次見」", 3, ems)).toEqual(["我說", "「下次", "見」"]);
  });

  it("breaks Japanese where a reader would", () => {
    const text = "アコースティックライブ・佐々木ょり";
    for (let width = 3; width < 12; width++) {
      const lines = wrap(text, width, ems);
      expect(lines.join("")).toBe(text);
      for (const line of lines) expect(line).not.toMatch(/^[ーィッ・々ょ]/u);
    }
  });

  it("loses nothing", () => {
    const text = "貢寮國際海洋音樂祭 2023（第一天）Dear Sweet John,";
    for (let width = 1; width < 30; width++) {
      expect(wrap(text, width, ems).join("").replaceAll(" ", "")).toBe(text.replaceAll(" ", ""));
    }
  });
});

describe("balance", () => {
  it("makes lines of similar length", () => {
    expect(balance("貢寮國際海洋音樂祭", 2, ems)).toEqual(["貢寮國際海", "洋音樂祭"]);
    expect(balance("一二三四五六七八九十一二三四五六七八九十", 2, ems).map(ems)).toEqual([10, 10]);
    expect(balance("祭", 3, ems)).toEqual(["祭"]);
  });
});

describe("shorten", () => {
  it("cuts only what does not fit", () => {
    expect(shorten("後台", 4, ems)).toBe("後台");
    expect(shorten("高雄流行音樂中心", 5, ems)).toBe("高雄流行…");
  });
});
