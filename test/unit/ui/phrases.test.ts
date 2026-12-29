import { describe, expect, it } from "vitest";
import { clauses } from "../../../src/lib/phrases.ts";
import { actsLine, stopNote } from "../../../src/ui/picker/phrases.ts";

const cut = (line: string) => clauses(line).filter((_, i) => i % 2 === 0);

describe("acts", () => {
  it("are guests at the band's own shows and share the bill elsewhere", () => {
    expect(actsLine(["甲", "乙"], "oneman")).toBe("嘉賓：甲、乙");
    expect(actsLine(["甲"], "coheadline")).toBe("同台：甲");
    expect(actsLine(["甲"], "milestone")).toBe("同台：甲");
    expect(actsLine([], "coheadline")).toBeNull();
  });

  it("are named once and stay in one piece", () => {
    const line = actsLine(["甲 The Band", "乙", "甲 The Band"], "coheadline") ?? "";
    expect(cut(line)).toEqual(["同台：", "甲\u00a0The\u00a0Band、", "乙"]);
  });
});

describe("note of a stop", () => {
  const shared = { title: "Series", kind: "coheadline" } as const;
  const tour = { title: "Spring Tour", kind: "oneman" } as const;

  it("is its own name without the one of the tour, or the acts of a shared bill", () => {
    expect(stopNote({ title: "Spring Tour 加場" }, tour)).toBe("加場");
    expect(stopNote({ with: ["甲"] }, shared)).toBe("同台：甲");
  });

  it("leaves guests of a tour out", () => {
    expect(stopNote({ with: ["甲"] }, tour)).toBeNull();
    expect(stopNote({}, shared)).toBeNull();
  });
});
