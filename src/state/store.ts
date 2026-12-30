import * as z from "zod/mini";
import { LIMITS, OWN_MOTIFS, type ImageAmount, type ImageDesign, type ImageSize, type OwnShow } from "../../shared/types.ts";
import { choiceWith } from "../lib/five.ts";
import { checkOwnShow, truncate, type OwnShowInput } from "../lib/own.ts";
import { NO_FILTERS, type Filters } from "../lib/picker.ts";
import { readJson, writeJson, type StorageLike } from "../lib/storage.ts";

export const STORAGE_KEY = "re-dear/v1";

export interface State {
  /** Ids from the list, in the order they were put on. */
  shows: readonly string[];
  own: readonly OwnShow[];
  /** Ids of the shows chosen by hand for a letter with five of more, in the order they were chosen. */
  favourites: readonly string[];
  /** Ids from the list of shows somebody could not go to. One that has been put on since does not count. */
  missed: readonly string[];
  name: string;
  /** Album id whose era the picker starts from; null means from the beginning. */
  era: string | null;
  /** The years whose festivals are unfolded, and those whose campus shows are. */
  openFestivals: readonly number[];
  openCampus: readonly number[];
  design: ImageDesign;
  size: ImageSize;
  amount: ImageAmount;
  /** Ids of all shows that were there when somebody last saw the letter with only five of them on it. */
  seen: readonly string[];
  /** Not remembered between visits. */
  filters: Filters;
}

/** Puts back what a removal took off. Does nothing if the show is back already. */
export type Undo = () => void;

export interface Store {
  getState(): State;
  subscribe(listener: () => void): () => void;
  /** For shows from the list; own shows are taken off with `remove`. */
  toggle(id: string): void;
  setMany(ids: readonly string[], on: boolean): void;
  /** Takes off a listed or own show. Null when it was not selected. */
  remove(id: string): Undo | null;
  /** Null when the input does not pass `checkOwnShow`. */
  addOwn(input: OwnShowInput): string | null;
  /** False when there is no such show or the input does not pass `checkOwnShow`. */
  editOwn(id: string, input: OwnShowInput): boolean;
  /** Forgets everything. */
  clear(): void;
  setFavourites(ids: readonly string[]): void;
  setMissed(ids: readonly string[]): void;
  setName(name: string): void;
  setEra(era: string | null): void;
  /** Unfolds the festivals or the campus shows of a year, or folds them away. */
  toggleYear(open: "openFestivals" | "openCampus", year: number): void;
  setDesign(design: ImageDesign): void;
  setSize(size: ImageSize): void;
  setAmount(amount: ImageAmount): void;
  /** To be called with all of them while the letter can be seen and there are more than five. */
  see(ids: readonly string[]): void;
  /** Changing the door also clears the area. */
  setFilters(filters: Partial<Filters>): void;
  /** Re-reads storage after another tab wrote to it. */
  reload(): void;
}

export interface StoreOptions {
  storage: StorageLike;
  isShow: (id: string) => boolean;
}

const ownSchema = z.object({
  id: z.string().check(z.startsWith("own-")),
  date: z.string(),
  title: z.string(),
  city: z.catch(z.string(), ""),
  motif: z.catch(z.enum(OWN_MOTIFS), OWN_MOTIFS[0]),
});

// Each field falls back on its own so that one damaged value does not cost the selection.
const savedSchema = z.object({
  v: z.literal(1),
  shows: z.catch(z.array(z.unknown()), []),
  own: z.catch(z.array(z.unknown()), []),
  favourites: z.catch(z.array(z.string()), []),
  missed: z.catch(z.array(z.string()), []),
  name: z.catch(z.string(), ""),
  era: z.catch(z.nullable(z.string()), null),
  openFestivals: z.catch(z.array(z.int()), []),
  openCampus: z.catch(z.array(z.int()), []),
  design: z.catch(z.enum(["stamps", "letter", "cover"]), "stamps"),
  size: z.catch(z.enum(["story", "feed"]), "story"),
  amount: z.catch(z.enum(["five", "all"]), "five"),
  seen: z.catch(z.array(z.string()), []),
});

function loadOwn(entries: readonly unknown[]): OwnShow[] {
  const own = entries.flatMap((entry) => {
    const saved = ownSchema.safeParse(entry).data;
    if (!saved) return [];
    const { id, ...show } = saved;
    const { value, errors } = checkOwnShow({
      ...show,
      title: truncate(show.title, LIMITS.ownTitle),
      city: truncate(show.city, LIMITS.ownCity),
    });
    return errors.length > 0 ? [] : [{ id, ...value }];
  });
  return [...new Map(own.map((show) => [show.id, show])).values()];
}

// crypto.randomUUID is missing outside secure contexts, and these ids only have to differ on one device.
const ownId = () => `own-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export function createStore({ storage, isShow }: StoreOptions): Store {
  const listeners = new Set<() => void>();
  // Ids this build does not know (saved by a newer one) are carried along untouched.
  let unknown: string[] = [];
  let state = load(NO_FILTERS);

  function load(filters: Filters): State {
    const saved = savedSchema.safeParse(readJson(storage, STORAGE_KEY)).data;
    const ids = [...new Set((saved?.shows ?? []).filter((id): id is string => typeof id === "string" && id !== ""))];
    unknown = ids.filter((id) => !isShow(id));
    return {
      shows: ids.filter(isShow),
      own: loadOwn(saved?.own ?? []),
      favourites: saved?.favourites ?? [],
      missed: saved?.missed.filter(isShow) ?? [],
      name: truncate(saved?.name ?? "", LIMITS.name),
      era: saved?.era ?? null,
      openFestivals: saved?.openFestivals ?? [],
      openCampus: saved?.openCampus ?? [],
      design: saved?.design ?? "stamps",
      size: saved?.size ?? "story",
      amount: saved?.amount ?? "five",
      seen: saved?.seen ?? [],
      filters,
    };
  }

  function emit(next: State): void {
    state = next;
    for (const listener of listeners) listener();
  }

  function update(patch: Partial<State>): void {
    const next = { ...state, ...patch };
    const { filters: _, ...remembered } = next;
    writeJson(storage, STORAGE_KEY, { v: 1, ...remembered, shows: [...next.shows, ...unknown] });
    emit(next);
  }

  const isOn = (id: string) => state.shows.includes(id);

  function setMany(ids: readonly string[], on: boolean): void {
    const wanted = new Set(ids);
    if (!on) {
      update({ shows: state.shows.filter((id) => !wanted.has(id)) });
      return;
    }
    const added = [...wanted].filter((id) => isShow(id) && !isOn(id));
    update({ shows: [...state.shows, ...added], favourites: choiceWith(added, state) });
  }

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    toggle: (id) => setMany([id], !isOn(id)),
    setMany,
    remove(id) {
      const index = state.shows.indexOf(id);
      if (index >= 0) {
        setMany([id], false);
        return () => {
          if (!isOn(id)) update({ shows: [...state.shows.slice(0, index), id, ...state.shows.slice(index)] });
        };
      }
      const ownIndex = state.own.findIndex((show) => show.id === id);
      const removed = state.own[ownIndex];
      if (!removed) return null;
      update({ own: state.own.filter((show) => show !== removed) });
      return () => {
        if (!state.own.some((show) => show.id === id)) update({ own: [...state.own.slice(0, ownIndex), removed, ...state.own.slice(ownIndex)] });
      };
    },
    addOwn(input) {
      const { value, errors } = checkOwnShow(input);
      if (errors.length > 0) return null;
      const id = ownId();
      update({ own: [...state.own, { id, ...value }], favourites: choiceWith([id], state) });
      return id;
    },
    editOwn(id, input) {
      const { value, errors } = checkOwnShow(input);
      if (errors.length > 0 || !state.own.some((show) => show.id === id)) return false;
      update({ own: state.own.map((show) => (show.id === id ? { id, ...value } : show)) });
      return true;
    },
    clear() {
      unknown = [];
      update({
        shows: [],
        own: [],
        favourites: [],
        missed: [],
        name: "",
        era: null,
        openFestivals: [],
        openCampus: [],
        design: "stamps",
        size: "story",
        amount: "five",
        seen: [],
        filters: NO_FILTERS,
      });
    },
    setFavourites: (favourites) => update({ favourites }),
    setMissed: (missed) => update({ missed }),
    // Not cut here: symbols still being composed count for more than the characters they become.
    setName: (name) => update({ name }),
    setEra: (era) => update({ era }),
    toggleYear(open, year) {
      const years = state[open].includes(year) ? state[open].filter((other) => other !== year) : [...state[open], year];
      update(open === "openCampus" ? { openCampus: years } : { openFestivals: years });
    },
    setDesign: (design) => update({ design }),
    setSize: (size) => update({ size }),
    setAmount: (amount) => update({ amount }),
    see(ids) {
      if (ids.some((id) => !state.seen.includes(id))) update({ seen: ids });
    },
    setFilters(patch) {
      const moved = patch.door !== undefined && patch.door !== state.filters.door;
      emit({ ...state, filters: { ...state.filters, ...(moved && { area: null }), ...patch } });
    },
    reload: () => emit(load(state.filters)),
  };
}
