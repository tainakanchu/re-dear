import type { KeyboardEvent } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ignoreStrayTaps, isMeantSince, leaveOnEnter, watchPresses } from "../../../src/ui/press.ts";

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

describe("a second tap on the same spot", () => {
  interface Thing {
    closest: () => Thing | null;
  }
  const paper: Thing = { closest: () => null };
  const button = (): Thing => {
    const whole: Thing = { closest: () => whole };
    return whole;
  };
  const [first, second] = [button(), button()];

  /** What is on the page, so many px from its left edge. */
  let under: (x: number) => Thing;
  let page: EventTarget;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("document", { elementFromPoint: (x: number) => under(x) });
    vi.stubGlobal("requestAnimationFrame", (draw: () => void) => setTimeout(draw, 16));
    page = new EventTarget();
    ignoreStrayTaps(page as HTMLElement);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  /** Whether it counts, so many ms after the one before. */
  function tap(after: number, x: number, { type = "click", detail = 1, target = under(x) } = {}): boolean {
    vi.advanceTimersByTime(after);
    const event = Object.assign(new Event(type, { cancelable: true }), { clientX: x, clientY: 0, detail });
    Object.defineProperties(event, { target: { value: target }, timeStamp: { value: performance.now() } });
    page.dispatchEvent(event);
    // Neither the page nor the browser does anything with it, or both do.
    expect(event.cancelBubble).toBe(event.defaultPrevented);
    return !event.defaultPrevented;
  }

  it("does not count on what the first one has brought there", () => {
    under = () => first;
    expect(tap(0, 100)).toBe(true);
    under = () => second;
    // Nor does a third one: they all belong to the first.
    expect([tap(200, 103), tap(200, 100)]).toEqual([false, false]);
    expect(tap(200, 100)).toBe(true);
  });

  it("counts when somebody has just missed a small button", () => {
    under = (x) => (x < 100 ? paper : x < 144 ? first : second);
    expect([tap(0, 94), tap(150, 106)]).toEqual([true, true]);
    expect([tap(1000, 150), tap(150, 138)]).toEqual([true, true]);
    // A mouse that was let go beside the button it was pressed on.
    expect([tap(1000, 150, { target: paper }), tap(150, 150)]).toEqual([true, true]);
  });

  it("counts on the same button, wherever it is hit and even if it has moved a little", () => {
    const words: Thing = { closest: () => first };
    under = (x) => (x < 90 ? words : x < 110 ? first : paper);
    expect([tap(0, 80), tap(60, 100)]).toEqual([true, true]);
    under = (x) => (x < 110 ? paper : words);
    expect(tap(60, 115)).toBe(true);
  });

  it("counts further away, whatever the first one has changed", () => {
    under = () => first;
    tap(0, 100);
    under = () => second;
    expect([tap(100, 124), tap(0, 125)]).toEqual([false, true]);
  });

  it("counts when the page has been scrolled in between, by a finger, a wheel or a key", () => {
    for (const scroll of ["pointercancel", "wheel", "keydown"]) {
      under = () => first;
      expect(tap(1000, 100)).toBe(true);
      page.dispatchEvent(new Event(scroll));
      under = () => second;
      expect(tap(300, 100)).toBe(true);
    }
  });

  it("does not count before the answer to the first one can be seen, however long that takes", () => {
    const frames: (() => void)[] = [];
    vi.stubGlobal("requestAnimationFrame", (draw: () => void) => frames.push(draw));
    under = () => first;
    tap(0, 100);
    under = () => second;
    expect(tap(5000, 100)).toBe(false);
    frames.forEach((draw) => draw());
    expect([tap(400, 100), tap(200, 100)]).toEqual([false, true]);
  });

  it("is left out before it moves the focus", () => {
    under = () => first;
    tap(0, 100);
    under = () => second;
    expect(tap(200, 100, { type: "mousedown" })).toBe(false);
  });

  it("is not the click that belongs to a press", () => {
    under = () => first;
    tap(0, 100, { type: "mousedown" });
    under = () => second;
    expect(tap(80, 100)).toBe(true);
  });

  it("is none when it comes from a key or a script", () => {
    under = () => first;
    tap(0, 100);
    under = () => second;
    expect([tap(100, 100, { detail: 0 }), tap(100, 100)]).toEqual([true, false]);
  });

  it("is not the click that a label passes on to its field, even after the focus has scrolled the page", () => {
    under = () => first;
    tap(0, 100);
    under = () => second;
    expect(tap(0, 100, { target: first })).toBe(true);
    // The real one still is.
    expect(tap(200, 100)).toBe(false);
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
