import { afterEach, describe, expect, it, vi } from "vitest";

vi.stubGlobal("window", new EventTarget());
vi.stubGlobal("document", { createElement: () => ({}) });
vi.stubGlobal("getComputedStyle", () => ({ getPropertyValue: () => "0ms" }));
vi.mock("../../../src/art/letter.ts", async (original) => ({
  ...(await original<object>()),
  loadLetterFonts: () => new Promise(() => {}),
}));
const { store } = await import("../../../src/state/index.ts");
const { captionOf, letter } = await import("../../../src/ui/letter/letter.ts");
const { freePlaces, giveUpPlace, isChoice, isUnseen, keepPlace, leaveOut, offerFor, putOn } = await import(
  "../../../src/ui/letter/five.ts"
);
const { notice } = await import("../../../src/ui/quiet.ts");
const { toggleShow } = await import("../../../src/ui/shows.ts");

/** Not put on in the order of their dates. */
const SEVEN = [
  "2025-12-06-taipei",
  "2018-03-17-kaohsiung",
  "2022-04-09-taipei",
  "2019-09-22-taipei",
  "2023-02-19-kaohsiung",
  "2020-07-19-taipei",
  "2017-03-05-taipei",
] as const;
const ANOTHER = "2016-11-13-taipei";
const own = { date: "2016-05", title: "校慶", city: "", motif: "campus" } as const;

const options = () => letter.get().options;
const idsOf = (items: readonly { id: string }[]) => items.map(({ id }) => id);
const onLetter = () => idsOf(options().items);
const byDate = (ids: readonly string[]) => [...ids].sort();
const item = (id: string) => options().selected.find((one) => one.id === id)!;
/** One tap on it in the list. */
const tap = (id: string) => toggleShow(id, { scrollIntoView: () => {} } as unknown as Element);
const said = () => notice.get()?.message;
const undo = () => notice.get()?.undo?.();

afterEach(() => store.clear());

describe("the shows on the letter", () => {
  it("are all of them up to five", () => {
    store.setMany(SEVEN.slice(0, 5), true);
    expect(onLetter()).toEqual(byDate(SEVEN.slice(0, 5)));
    expect(isChoice(options())).toBe(false);
  });

  it("are the five put on last until somebody chooses, so that a new one is always among them", () => {
    store.setMany(SEVEN.slice(0, 6), true);
    expect(onLetter()).toEqual(byDate(SEVEN.slice(1, 6)));
    store.toggle(SEVEN[6]);
    expect(onLetter()).toEqual(byDate(SEVEN.slice(2)));
    const id = store.addOwn(own)!;
    expect(onLetter()).toEqual([id, ...byDate(SEVEN.slice(3))]);
    expect(isChoice(options())).toBe(true);
    // Even if there are more own shows than fit.
    const five = Array.from({ length: 5 }, () => store.addOwn(own)!);
    expect(onLetter()).toContain(five[4]);
    store.toggle(ANOTHER);
    expect(onLetter()).toContain(ANOTHER);
  });

  it("stay as they were chosen when others are put on", () => {
    store.setMany(SEVEN.slice(0, 6), true);
    putOn(item(SEVEN[0]), options());
    const chosen = byDate([...SEVEN.slice(2, 6), SEVEN[0]]);
    expect(onLetter()).toEqual(chosen);
    store.toggle(SEVEN[6]);
    expect(onLetter()).toEqual(chosen);
    // Without any of them there is no choice left.
    store.setFavourites(["gone"]);
    expect(onLetter()).toEqual(byDate(SEVEN.slice(2)));
  });

  it("take in what is put on next as soon as there is a place", () => {
    const chosen = SEVEN.slice(0, 5);
    store.setMany(SEVEN, true);
    store.setFavourites(chosen);
    // It was another night.
    store.toggle(chosen[0]!);
    expect(onLetter()).toEqual(byDate(chosen.slice(1)));
    store.toggle(ANOTHER);
    expect(onLetter()).toEqual(byDate([...chosen.slice(1), ANOTHER]));
    // One was left out on purpose.
    leaveOut(item(ANOTHER));
    store.setMany(["2016-12-15-taipei", "2017-01-14-taipei"], true);
    expect(onLetter()).toEqual(byDate([...chosen.slice(1), "2017-01-14-taipei"]));
  });

  it("keep those chosen by hand when there were fewer than five in between", () => {
    store.setMany(SEVEN.slice(0, 6), true);
    store.setFavourites(SEVEN.slice(0, 5));
    // Of five, all are on it.
    store.toggle(SEVEN[0]);
    expect(onLetter()).toEqual(byDate(SEVEN.slice(1, 6)));
    // Of six, the one that nobody has chosen makes room.
    store.toggle(SEVEN[6]);
    expect(onLetter()).toEqual(byDate([...SEVEN.slice(1, 5), SEVEN[6]]));
    store.setMany(SEVEN.slice(1, 4), false);
    store.setMany([ANOTHER, "2016-12-15-taipei", "2017-01-14-taipei"], true);
    expect(onLetter()).toHaveLength(5);
    expect(onLetter()).toContain(SEVEN[4]);
  });

  it("are the same as before when a whole tour is taken off and put on again", () => {
    store.setMany(SEVEN, true);
    store.setFavourites([SEVEN[0], SEVEN[2], SEVEN[3], SEVEN[5], SEVEN[6]]);
    const before = onLetter();
    store.setMany(SEVEN.slice(0, 3), false);
    store.setMany(SEVEN.slice(0, 3), true);
    expect(onLetter()).toEqual(before);
  });

  it("are all of them if somebody wants that, but never on the cover", () => {
    store.setMany(SEVEN, true);
    store.setAmount("all");
    for (const design of ["stamps", "letter"] as const) {
      store.setDesign(design);
      expect(onLetter()).toEqual(byDate(SEVEN));
    }
    store.setDesign("cover");
    expect(onLetter()).toEqual(byDate(SEVEN.slice(2)));
  });

  it("are the only ones that the text for the post names", () => {
    store.setMany(SEVEN.slice(0, 6), true);
    expect(captionOf(options())).not.toContain("2025.12.06");
    store.setAmount("all");
    expect(captionOf(options())).toContain("2025.12.06");
  });
});

describe("choosing five", () => {
  it("takes five taps, each in place of the one put on first", () => {
    store.setMany(SEVEN, true);
    store.setMany(["2016-11-13-taipei", "2016-12-15-taipei", "2017-01-14-taipei"], true);
    const chosen = SEVEN.slice(0, 5);
    for (const id of chosen) putOn(item(id), options());
    expect(onLetter()).toEqual(byDate(chosen));
  });

  it("says which one had to go, and undoes it", () => {
    store.setMany(SEVEN.slice(0, 6), true);
    const before = onLetter();
    putOn(item(SEVEN[0]), options());
    expect(said()).toBe("Nice to Meet You Again 高雄 2018.03.17 已換掉");
    undo();
    expect(onLetter()).toEqual(before);
    // Nobody has chosen: the next one is among them again.
    store.toggle(SEVEN[6]);
    expect(onLetter()).toContain(SEVEN[6]);
  });

  it("leaves one out that is tapped again, but not the last one, and never takes it off the list", () => {
    store.setMany(SEVEN, true);
    store.setFavourites([SEVEN[1], SEVEN[2]]);
    leaveOut(item(SEVEN[2]));
    expect(onLetter()).toEqual([SEVEN[1]]);
    leaveOut(item(SEVEN[1]));
    expect(onLetter()).toEqual([SEVEN[1]]);
    expect(notice.get()).toMatchObject({ message: "信裡至少放一場。", undo: undefined });
    putOn(item(SEVEN[2]), options());
    expect(notice.get()).toBeNull();
    expect(onLetter()).toEqual([SEVEN[1], SEVEN[2]]);
    expect(store.getState().shows).toEqual(SEVEN);
  });
});

describe("a letter with five of more", () => {
  const unseen = () => isUnseen(options(), store.getState().seen);
  const look = () => store.see(idsOf(options().selected));

  it("has to be seen before it is sent, and again when a new show finds no place on it", () => {
    store.setMany(SEVEN.slice(0, 5), true);
    expect(unseen()).toBe(false);
    store.toggle(SEVEN[5]);
    expect(unseen()).toBe(true);
    look();
    store.toggle(SEVEN[6]);
    expect([onLetter().includes(SEVEN[6]), unseen()]).toEqual([true, false]);
    putOn(item(SEVEN[0]), options());
    tap(ANOTHER);
    expect([onLetter().includes(ANOTHER), unseen()]).toEqual([false, true]);
    undo();
    expect(unseen()).toBe(false);
    tap(ANOTHER);
    store.setAmount("all");
    expect(unseen()).toBe(false);
  });
});

describe("a tap on the letter", () => {
  const labels = () => onLetter().map((id) => offerFor(options(), id)?.label);

  it("offers to leave a show out as long as there are others, and otherwise to take it off", () => {
    store.setMany(SEVEN, true);
    expect(new Set(labels())).toEqual(new Set(["不放這場"]));
    store.setAmount("all");
    expect(new Set(labels())).toEqual(new Set(["移除"]));
    store.setMany(SEVEN.slice(5), false);
    store.setAmount("five");
    expect(new Set(labels())).toEqual(new Set(["移除"]));
    expect(offerFor(options(), "gone")).toBeNull();
  });
});

describe("a place for a missed show", () => {
  const missed = () => idsOf(options().missed);

  it("is kept until it is given up or the show turns out to have been one of the evenings", () => {
    store.setMany(SEVEN.slice(0, 2), true);
    keepPlace(SEVEN[4]);
    keepPlace(SEVEN[3]);
    expect(missed()).toEqual([SEVEN[3], SEVEN[4]]);
    expect(captionOf(options())).toContain("也留個位子給沒去到的：\n2019.09.22");
    store.toggle(SEVEN[3]);
    expect(missed()).toEqual([SEVEN[4]]);
    const { item: print, label, accept } = offerFor(options(), SEVEN[4])!;
    expect([label, accept]).toEqual(["移除", giveUpPlace]);
    accept(print);
    expect(missed()).toEqual([]);
    undo();
    expect(missed()).toEqual([SEVEN[4]]);
    // Whatever comes in between, only the one that was given up comes back, and only once.
    accept(print);
    const giveBack = notice.get()?.undo;
    keepPlace(SEVEN[5]);
    expect(notice.get()).toBeNull();
    giveBack?.();
    giveBack?.();
    expect(missed()).toEqual([SEVEN[5], SEVEN[4]]);
  });

  it("goes to a show that needs it, the one kept last first, and comes back only with the undo", () => {
    store.setMany(SEVEN.slice(0, 3), true);
    keepPlace(SEVEN[4]);
    keepPlace(SEVEN[3]);
    tap(SEVEN[5]);
    expect(said()).toBe("Two-way Street 台北 2020.07.19 已加入，約翰的微醺 台北 2019.09.22 已換掉");
    expect(missed()).toEqual([SEVEN[4]]);
    undo();
    expect(missed()).toEqual([SEVEN[3], SEVEN[4]]);
    tap(SEVEN[5]);
    giveUpPlace(options().missed[0]!);
    expect(missed()).toEqual([]);
    undo();
    expect(missed()).toEqual([SEVEN[4]]);
    // It may turn out that somebody has been there.
    tap(SEVEN[4]);
    expect(said()).toBe("In Mind 高雄 2023.02.19 已加入");
  });

  it("goes to one that is chosen for the letter as well", () => {
    store.setMany(SEVEN, true);
    leaveOut(item(SEVEN[6]));
    keepPlace(ANOTHER);
    putOn(item(SEVEN[6]), options());
    expect([said(), missed()]).toEqual(["When nowhere meet Sweet John! 台北 2016.11.13 已換掉", []]);
    undo();
    expect([onLetter().length, missed()]).toEqual([4, [ANOTHER]]);
    putOn(item(SEVEN[6]), options());
    leaveOut(item(SEVEN[5]));
    expect(missed()).toEqual([]);
  });

  it("is only there on a letter full of stamps that has fewer than five", () => {
    keepPlace(ANOTHER);
    expect([freePlaces(options()), missed()]).toEqual([0, []]);
    store.setMany(SEVEN.slice(0, 4), true);
    expect([freePlaces(options()), missed().length]).toEqual([1, 1]);
    store.setDesign("letter");
    expect([freePlaces(options()), missed()]).toEqual([0, []]);
    store.setDesign("stamps");
    store.setMany(SEVEN, true);
    expect([freePlaces(options()), missed()]).toEqual([0, []]);
    leaveOut(item(SEVEN[5]));
    expect([freePlaces(options()), missed()]).toEqual([1, []]);
    keepPlace(ANOTHER);
    expect(missed()).toEqual([ANOTHER]);
    store.setAmount("all");
    expect([freePlaces(options()), missed()]).toEqual([0, []]);
  });
});
