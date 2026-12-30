import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const src = new URL("../../../src/", import.meta.url);
const sources = readdirSync(src, { recursive: true, encoding: "utf8" }).filter((path) => /\.tsx?$/.test(path));

describe("iPhones on iOS 15.4", () => {
  it("get no syntax and no method that they do not have", () => {
    // Lookbehind is a syntax error for them, which empties the page; the array copies came with iOS 16, style sheets
    // without an element with 16.4.
    const newer = /\(\?<[=!]|\.(toSorted|toSpliced|toReversed)\(|new CSSStyleSheet|adoptedStyleSheets/;
    expect(sources.length).toBeGreaterThan(30);
    expect(sources.filter((path) => newer.test(readFileSync(new URL(path, src), "utf8")))).toEqual([]);
  });
});
