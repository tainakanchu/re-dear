import { useState } from "react";
import { useStore } from "../useStore.ts";

/** Whether the stamp of a listed show is on, and whether it was put on just now and drops into place. */
export function useStamp(id: string): { on: boolean; fresh: boolean } {
  const on = useStore((state) => state.shows.includes(id));
  const [before, setBefore] = useState(on);
  const [fresh, setFresh] = useState(false);
  if (on !== before) {
    setBefore(on);
    setFresh(on);
  }
  return { on, fresh };
}
