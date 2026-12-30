import { showById } from "../../shared/data.ts";
import { browserStorage } from "../lib/storage.ts";
import { createStore, STORAGE_KEY } from "./store.ts";

export type { State, Store, Undo } from "./store.ts";

export const store = createStore({
  storage: browserStorage(),
  isShow: (id) => showById.has(id),
});

window.addEventListener("storage", (event) => {
  // key is null when another tab clears all storage.
  if (event.key === STORAGE_KEY || event.key === null) store.reload();
});
