import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { letterText } from "../../../src/art/messages.ts";
import { formatDate, formatDateLong } from "../../../src/lib/format.ts";
import { text } from "../../../src/text.ts";

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value === "function") return [String(value("甲", ["乙"])), String(value("甲", []))];
  return Object.values(value as object).flatMap(strings);
}

describe("text", () => {
  it("has no empty or exclaiming strings", () => {
    for (const string of strings(text)) expect(string).toMatch(/^[^!！]+$/);
  });

  it("never pits fans against each other", () => {
    expect(strings(text).filter((string) => /參戰|全勤|制霸|資深|老粉|完售/.test(string))).toEqual([]);
  });

  // In Taiwan that is also what LSD is called, and this page is about concerts.
  it("never speaks of stamps, nor of sticking them on", () => {
    const page = readFileSync(new URL("../../../index.html", import.meta.url), "utf8");
    expect([...strings(text), ...strings(letterText), page].filter((string) => /郵票|貼上/.test(string))).toEqual([]);
  });

  it("formats dates", () => {
    expect(["2018-03-07", "2019-05", "2019"].map(formatDate)).toEqual(["2018.03.07", "2019.05", "2019"]);
    expect(formatDateLong("2018-03-07")).toBe("2018年3月7日（三）");
  });
});
