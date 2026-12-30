import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hush, notice, say } from "../../../src/ui/quiet.ts";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  hush();
  vi.useRealTimers();
});

const said = () => notice.get()?.message;

describe("the quiet bar", () => {
  it("goes by itself after a few seconds, counted from the last thing said", () => {
    say("one");
    vi.advanceTimersByTime(4000);
    say("two");
    vi.advanceTimersByTime(4000);
    expect(said()).toBe("two");
    vi.advanceTimersByTime(2000);
    expect(said()).toBeUndefined();
  });

  it("can be told to take back one message without touching another", () => {
    say("still working");
    hush("still working");
    expect(said()).toBeUndefined();
    say("done");
    hush("still working");
    expect(said()).toBe("done");
  });
});
