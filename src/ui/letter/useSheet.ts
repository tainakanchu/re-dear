import { useEffect, useRef, useState } from "react";

const MARK = "letter";

const isMarked = (): boolean => window.history.state?.[MARK] === true;
function mark(): void {
  // On the way back a browser goes to the part of the page that the address names, not to where the page was.
  window.history.replaceState(window.history.state, "", window.location.href.split("#")[0]);
  window.history.pushState({ [MARK]: true }, "");
}

interface SheetControl {
  open: boolean;
  /** The browser has shown the way back by itself, as after a swipe from the edge of the screen. */
  swiped: boolean;
  show: () => void;
  hide: () => void;
}

/** A sheet that has its own step in the browser history, so that going back closes it. */
export function useSheet(): SheetControl {
  const [open, setOpen] = useState(isMarked);
  const [swiped, setSwiped] = useState(false);
  const wanted = useRef(open);
  /** Going back takes a moment. Until then the history is left alone, and a second step would leave the page. */
  const leaving = useRef(false);

  useEffect(() => {
    const follow = (event: PopStateEvent) => {
      if (leaving.current) {
        leaving.current = false;
        // It has been opened again in the meantime.
        if (wanted.current) mark();
        return;
      }
      wanted.current = isMarked();
      setSwiped(event.hasUAVisualTransition);
      setOpen(isMarked());
    };
    window.addEventListener("popstate", follow);
    return () => window.removeEventListener("popstate", follow);
  }, []);

  return {
    open,
    swiped,
    show() {
      wanted.current = true;
      setSwiped(false);
      setOpen(true);
      if (!leaving.current && !isMarked()) mark();
    },
    hide() {
      wanted.current = false;
      setOpen(false);
      if (leaving.current || !isMarked()) return;
      leaving.current = true;
      window.history.back();
    },
  };
}
