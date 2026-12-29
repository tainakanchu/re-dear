import { useLayoutEffect, useRef, type RefObject } from "react";
import { comeFrom } from "./motion.ts";

/**
 * For the mark that lies on the current one of some neighbours. These come first in the parent of the mark, and the
 * stylesheet puts it on number `at` of them. When that changes, it slides there from the one it was on.
 */
export function useMark(at: number): RefObject<HTMLSpanElement | null> {
  const mark = useRef<HTMLSpanElement>(null);
  const before = useRef(at);

  useLayoutEffect(() => {
    const element = mark.current;
    const from = element?.parentElement?.children[before.current];
    const to = element?.parentElement?.children[at];
    before.current = at;
    if (!element || !(from instanceof HTMLElement) || !(to instanceof HTMLElement)) return;
    comeFrom(element, from.offsetLeft - to.offsetLeft, from.offsetTop - to.offsetTop);
  }, [at]);

  return mark;
}
