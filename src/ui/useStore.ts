import { useSyncExternalStore } from "react";
import { store, type State } from "../state/index.ts";

/**
 * Follows one part of the state, so that a tap on one stamp does not render the whole list again.
 * `select` has to return the same value while that part is unchanged.
 */
export function useStore<T>(select: (state: State) => T): T {
  return useSyncExternalStore(store.subscribe, () => select(store.getState()));
}
