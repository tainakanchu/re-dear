import { afterEach, describe, expect, it, vi } from "vitest";
import { clauses, occasionApart, twoLines } from "../../../src/lib/phrases.ts";

const cut = (line: string) => clauses(line).filter((_, i) => i % 2 === 0);

describe("clauses", () => {
  it("end after punctuation and at spaces next to Chinese", () => {
    expect(cut("晴天，雨天都唱")).toEqual(["晴天，", "雨天都唱"]);
    expect(cut("《海邊》音樂會")).toEqual(["《海邊》", "音樂會"]);
    expect(cut("來玩！音浪節")).toEqual(["來玩！", "音浪節"]);
    expect(cut("Night One 海邊 音樂會")).toEqual(["Night One", "海邊", "音樂會"]);
  });

  it("keep a number with what it counts", () => {
    expect(cut("海邊祭 6.5 屆")).toEqual(["海邊祭", "6.5 屆"]);
  });

  it("leave English and brackets in one piece", () => {
    expect(cut("When We Were Young!")).toEqual(["When We Were Young!"]);
    expect(cut("Hello!（與 The Band）")).toEqual(["Hello!", "（與 The Band）"]);
  });

  it("lose nothing", () => {
    for (const line of ["（括號）", "結尾，", "A 甲 B、乙（丙 C）丁", ""]) expect(clauses(line).join("")).toBe(line);
  });
});

describe("what an evening is", () => {
  it("stands apart from what it is called", () => {
    const apart = (name: string) => occasionApart(name).join("／");
    for (const name of [
      "北韻獎草地／音樂會",
      "逢甲新鮮人／演唱會",
      "佰柒聯合畢業歌／發表會",
      "中山女高／春季晚會",
      "石岡熱氣球／嘉年華",
    ]) {
      expect(apart(name.replace("／", ""))).toBe(name);
    }
    // Only at the end, and with a name before it.
    expect(["音樂節", "嘉年華之夜", "梨貓祭", ""].map(apart)).toEqual(["音樂節", "嘉年華之夜", "梨貓祭", ""]);
  });
});

describe("two lines", () => {
  /** Chinese characters are square, Latin ones about half as wide. */
  const ems = (text: string) => [...text].reduce((sum, char) => sum + (char > "\u2e7f" ? 1 : 0.55), 0);
  const divided = (text: string) => twoLines(text, ems).join("／");

  afterEach(() => vi.unstubAllGlobals());

  it("divide a name where a reader would pause", () => {
    for (const name of [
      "草悟野餐／音樂節",
      "漂遊者森林／音樂祭",
      "上海／簡單生活節",
      "城市的／浪漫運作",
      "還好有人／跟我一樣",
      "Big Mountain ／大山音樂節",
      "春浪音樂節 ／山線",
      "浪人祭 ／6.5 屆",
      "Nice to Meet ／You Again",
      "GOOD ／AFTERNIGHT",
    ]) {
      expect(divided(name.replace("／", ""))).toBe(name.replace(" ／", "／"));
    }
  });

  it("keep the occasion with what it is called", () => {
    for (const name of [
      "誠品信義店／聖誕音樂會",
      "光映淡水／跨年演唱會",
      "桃園竹圍漁港／音樂派對",
      "日月潭文武傳奇／慶典嘉年華",
      "卓蘭峨崙廟／廟會",
      "眼底星空光點／音樂會",
      "海安街道／美術館開幕",
      "中央熱音社／期末成發",
      "佰柒聯合畢業歌／發表會",
      "中山女高／春季晚會",
    ]) {
      expect(divided(name.replace("／", ""))).toBe(name);
    }
  });

  it("end after a word in Latin letters, but not after a single one", () => {
    expect(divided("八德3C哈樂DAY")).toBe("八德3C／哈樂DAY");
    expect(divided("混東區潮FUN夏日趴")).toBe("混東區潮FUN／夏日趴");
    expect(divided("藝起來Dome一夏")).toBe("藝起來／Dome一夏");
    expect(divided("夏日K歌之夜")).toBe("夏日／K歌之夜");
  });

  it("never tear a word that the browser knows", () => {
    expect(divided("國立臺灣師範大學校慶演唱會與朋友們的夜晚聚")).toBe("國立臺灣師範大學校慶／演唱會與朋友們的夜晚聚");
    expect(divided("海邊小鎮週末野餐")).toBe("海邊小鎮／週末野餐");
    expect(divided("桜の季節のアコースティックライブ")).toBe("桜の季節の／アコースティックライブ");
  });

  it("get by without a dictionary", () => {
    vi.stubGlobal("Intl", {});
    expect(divided("漂遊者森林音樂祭")).toBe("漂遊者森林／音樂祭");
    expect(divided("一二三四五六")).toBe("一二三／四五六");
  });

  it("stay one line when there is nothing to divide", () => {
    for (const word of ["Mindcraft", "祭", "音樂節", ""]) expect(twoLines(word, ems)).toEqual([word]);
  });

  it("lose nothing but the space between them", () => {
    for (const text of ["A 甲 B、乙（丙 C）丁", "Tap It! 新團精選系列", "結尾，還有ー々"]) {
      expect(twoLines(text, ems).join("").replaceAll(" ", "")).toBe(text.replaceAll(" ", ""));
    }
  });
});
