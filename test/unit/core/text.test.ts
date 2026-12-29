import { describe, expect, it } from "vitest";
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

  it("formats dates", () => {
    expect(formatDate("2018-03-07")).toBe("2018.3.7");
    expect(formatDateLong("2018-03-17")).toBe("2018年3月17日（六）");
  });
});
