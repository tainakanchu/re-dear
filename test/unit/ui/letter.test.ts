import { afterEach, describe, expect, it, vi } from "vitest";

vi.stubGlobal("window", new EventTarget());
vi.stubGlobal("document", { createElement: () => ({}) });
const { store } = await import("../../../src/state/index.ts");
const { hidePage, letter, letterOnPage } = await import("../../../src/ui/letter/letter.ts");

const names = () => [letter.get().options.name, letterOnPage.get().options.name];

afterEach(() => {
  hidePage(false);
  store.setName("");
});

describe("the letter behind the open sheet", () => {
  it("stays as it is until the page can be seen again", () => {
    store.setName("小安");
    expect(names()).toEqual(["小安", "小安"]);
    hidePage(true);
    store.setName("小安和阿哲");
    expect(names()).toEqual(["小安和阿哲", "小安"]);
    hidePage(false);
    expect(names()).toEqual(["小安和阿哲", "小安和阿哲"]);
  });
});
