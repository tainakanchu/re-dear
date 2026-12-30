import { describe, expect, it, vi } from "vitest";
import { checkOwnShow, type OwnShowInput } from "../../../src/lib/own.ts";
import { NO_FILTERS } from "../../../src/lib/picker.ts";
import { memoryStorage, type StorageLike } from "../../../src/lib/storage.ts";
import { createStore, STORAGE_KEY } from "../../../src/state/store.ts";

const known = new Set(["a", "b", "c"]);
const open = (storage: StorageLike = memoryStorage()) =>
  createStore({ storage, isShow: (id) => known.has(id) });
const campus = { date: "2019-05-04", title: "校園演唱會", city: "台中", motif: "campus" } as const;

describe("store", () => {
  it("keeps the order shows were put on and remembers everything but the filters", () => {
    const storage = memoryStorage();
    const store = open(storage);
    store.toggle("b");
    store.setMany(["a", "b", "nope"], true);
    store.addOwn(campus);
    store.setName("甜".repeat(30));
    store.toggleYear("openFestivals", 2023);
    store.toggleYear("openCampus", 2019);
    store.setDesign("letter");
    store.setSize("feed");
    store.setFavourites(["b"]);
    store.setMissed(["c"]);
    store.setAmount("all");
    store.see(["b", "a"]);
    store.setFilters({ query: "tai" });
    const reopened = open(storage).getState();
    expect(reopened).toEqual({ ...store.getState(), name: "甜".repeat(20), filters: NO_FILTERS });
    expect([reopened.shows, reopened.design, reopened.size]).toEqual([["b", "a"], "letter", "feed"]);
    expect(reopened).toMatchObject({ favourites: ["b"], missed: ["c"], amount: "all", seen: ["b", "a"] });
    // Cut when read back, not while it is typed: symbols still being composed take more room.
    expect([store.getState().name.length, reopened.name.length]).toEqual([30, 20]);
    store.toggle("b");
    expect(store.getState().shows).toEqual(["a"]);
  });

  it("adds, edits and refuses own shows", () => {
    const store = open();
    const id = store.addOwn({ ...campus, title: "  校園   演唱會 " });
    expect(id).toMatch(/^own-[0-9a-z]+$/);
    expect(store.addOwn(campus)).not.toBe(id);
    expect(store.getState().own[0]).toEqual({ id, ...campus, title: "校園 演唱會" });
    expect(store.addOwn({ ...campus, title: " " })).toBeNull();
    expect(store.editOwn(id ?? "", { ...campus, city: "" })).toBe(true);
    expect(store.editOwn(id ?? "", { ...campus, date: "" })).toBe(false);
    expect(store.editOwn("own-none", campus)).toBe(false);
    expect(store.getState().own[0]?.city).toBe("");
    store.toggle(id ?? "");
    expect([store.getState().own.length, store.getState().shows]).toEqual([2, []]);
  });

  it("checks own shows by code points", () => {
    const errors = (patch: Partial<OwnShowInput>) => checkOwnShow({ ...campus, ...patch }).errors;
    expect(errors({ title: "🎸".repeat(24), city: "市".repeat(10) })).toEqual([]);
    expect(errors({ title: "🎸".repeat(25), city: "市".repeat(11) })).toEqual(["titleLong", "cityLong"]);
    expect(errors({ date: "2019-02-30", title: "" })).toEqual(["date", "titleRequired"]);
    expect(errors({ date: "2015-12-31" })).toEqual(["dateRange"]);
    expect(errors({ date: "2026-12-24" })).toEqual([]);
    expect(errors({ date: "2026-12-25" })).toEqual(["dateRange"]);
  });

  it("takes a year or a month when the day is forgotten", () => {
    const errors = (date: string) => checkOwnShow({ ...campus, date }).errors;
    expect([errors("2019"), errors("2019-05"), errors("2026-12")]).toEqual([[], [], []]);
    expect([errors(""), errors("2019-13"), errors("19-05"), errors("2027")]).toEqual([["date"], ["date"], ["date"], ["dateRange"]]);
  });

  it("falls back to the first drawing when a saved one is unknown", () => {
    const storage = memoryStorage();
    open(storage).addOwn(campus);
    storage.setItem(STORAGE_KEY, (storage.getItem(STORAGE_KEY) ?? "").replace('"motif":"campus"', '"motif":"gone"'));
    expect(open(storage).getState().own[0]?.motif).toBe("postbox");
  });

  it("undoes a removal in place, once", () => {
    const store = open();
    store.setMany(["a", "b", "c"], true);
    const undo = store.remove("b");
    expect(store.getState().shows).toEqual(["a", "c"]);
    undo?.();
    undo?.();
    expect(store.getState().shows).toEqual(["a", "b", "c"]);

    const first = store.addOwn(campus) ?? "";
    store.addOwn(campus);
    const before = store.getState().own;
    const undoOwn = store.remove(first);
    expect(store.getState().own).toHaveLength(1);
    undoOwn?.();
    undoOwn?.();
    expect(store.getState().own).toEqual(before);
    expect(store.remove("nope")).toBeNull();
  });

  it("survives damaged or blocked storage", () => {
    const storage = memoryStorage();
    for (const raw of ["{", "null", "[1]", '{"v":9}']) {
      storage.setItem(STORAGE_KEY, raw);
      expect(open(storage).getState().shows).toEqual([]);
    }
    const own = [
      { id: "own-1", date: "2019-05-04", title: "甜".repeat(30), city: 7 },
      { id: "own-2", date: "soon", title: "x" },
      { id: "a", date: "2019-05-04", title: "x" },
      null,
    ];
    const damaged = { name: 5, design: "neon", shows: ["a", 7, "a", "b"], own, favourites: "a", missed: [7], amount: 5 };
    storage.setItem(STORAGE_KEY, JSON.stringify({ v: 1, ...damaged, seen: "a" }));
    const state = open(storage).getState();
    expect([state.shows, state.name, state.design]).toEqual([["a", "b"], "", "stamps"]);
    expect(state).toMatchObject({ favourites: [], missed: [], amount: "five", seen: [] });
    expect(state.own).toEqual([{ id: "own-1", date: "2019-05-04", title: "甜".repeat(24), city: "", motif: "postbox" }]);

    const fail = () => {
      throw new Error("blocked");
    };
    const store = open({ getItem: fail, setItem: fail, removeItem: fail });
    store.toggle("a");
    expect(store.getState().shows).toEqual(["a"]);
  });

  it("hides unknown ids but only erases them on clear", () => {
    const storage = memoryStorage();
    storage.setItem(STORAGE_KEY, '{"v":1,"shows":["future"],"missed":["future"]}');
    const store = open(storage);
    store.toggle("a");
    expect(store.getState()).toMatchObject({ shows: ["a"], missed: [] });
    expect(storage.getItem(STORAGE_KEY)).toContain("future");
    store.addOwn(campus);
    store.setName("n");
    store.toggleYear("openFestivals", 2023);
    store.toggleYear("openCampus", 2019);
    store.setFavourites(["a"]);
    store.setMissed(["b"]);
    store.setAmount("all");
    store.see(["a"]);
    store.clear();
    expect(storage.getItem(STORAGE_KEY)).not.toContain("future");
    expect(open(storage).getState()).toEqual(open().getState());
  });

  it("keeps the open years of campus shows apart, where a page that does not know them reads the others", () => {
    const storage = memoryStorage();
    storage.setItem(STORAGE_KEY, '{"v":1,"shows":["a"],"openFestivals":[2023]}');
    const store = open(storage);
    expect(store.getState()).toMatchObject({ openFestivals: [2023], openCampus: [] });
    for (const year of [2019, 2023, 2019]) store.toggleYear("openCampus", year);
    expect(JSON.parse(storage.getItem(STORAGE_KEY) ?? "")).toMatchObject({
      v: 1,
      shows: ["a"],
      openFestivals: [2023],
      openCampus: [2023],
    });
  });

  it("reads what an earlier version has saved, and lets go of what is not used any more", () => {
    const storage = memoryStorage();
    storage.setItem(STORAGE_KEY, '{"v":1,"shows":["b"],"name":"n","era":"inmind","openFestivals":[2023]}');
    open(storage).toggle("a");
    const saved = JSON.parse(storage.getItem(STORAGE_KEY) ?? "");
    expect(saved).toMatchObject({ shows: ["b", "a"], name: "n", openFestivals: [2023] });
    expect(saved).not.toHaveProperty("era");
  });

  it("notifies subscribers", () => {
    const store = open();
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.toggle("a");
    unsubscribe();
    store.toggle("b");
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
