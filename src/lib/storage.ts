export type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/** Stands in when the browser refuses storage, so the page keeps working for the visit. */
export function memoryStorage(): StorageLike {
  const items = new Map<string, string>();
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: (key) => void items.delete(key),
  };
}

export function browserStorage(): StorageLike {
  try {
    // Reading the property itself throws when storage is blocked.
    return window.localStorage;
  } catch {
    return memoryStorage();
  }
}

/** Parsed JSON, or null when the item is missing, unreadable or not JSON. */
export function readJson(storage: StorageLike, key: string): unknown {
  try {
    return JSON.parse(storage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

export function writeJson(storage: StorageLike, key: string, value: unknown): void {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Full or blocked storage: the visit still works, it just is not remembered.
  }
}
