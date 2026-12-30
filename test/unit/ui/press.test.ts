import type { KeyboardEvent } from "react";
import { describe, expect, it, vi } from "vitest";
import { isMeantSince, leaveOnEnter, watchPresses } from "../../../src/ui/press.ts";

describe("Enter in a field whose text counts at once", () => {
  function press(key: string, { isComposing = false, keyCode = 0 } = {}) {
    const blur = vi.fn();
    leaveOnEnter({ key, keyCode, nativeEvent: { isComposing }, currentTarget: { blur } } as unknown as KeyboardEvent<HTMLInputElement>);
    return blur;
  }

  it("puts the keyboard of a phone away", () => {
    expect(press("Enter", { keyCode: 13 })).toHaveBeenCalledOnce();
    expect(press("a", { keyCode: 65 })).not.toHaveBeenCalled();
  });

  it("only confirms a word while one is being composed", () => {
    expect(press("Enter", { isComposing: true, keyCode: 229 })).not.toHaveBeenCalled();
    // Safari: the composition has ended by then.
    expect(press("Enter", { keyCode: 229 })).not.toHaveBeenCalled();
  });
});

describe("a tap right after a change", () => {
  it("was not meant for what has just come", () => {
    expect([1100, 1500, 1501].map((timeStamp) => isMeantSince(1000, { timeStamp }))).toEqual([false, false, true]);
  });
});

describe("focus rings", () => {
  it("are left out from a tap to the next key", () => {
    const toggleAttribute = vi.fn();
    const page = Object.assign(new EventTarget(), { toggleAttribute });
    watchPresses(page as unknown as HTMLElement);
    for (const type of ["pointerdown", "keydown"]) page.dispatchEvent(new Event(type));
    expect(toggleAttribute.mock.calls).toEqual([
      ["data-pressed", true],
      ["data-pressed", false],
    ]);
  });
});
