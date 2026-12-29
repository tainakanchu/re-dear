import { useEffect, useRef, useState } from "react";

const MARK = "letter";

const isMarked = (): boolean => window.history.state?.[MARK] === true;

/** A sheet that has its own step in the browser history, so that going back closes it. */
export function useSheet(): { open: boolean; show: () => void; hide: () => void } {
  const [open, setOpen] = useState(isMarked);
  /** Going back takes a moment; a second tap in it must not go back once more and leave the page. */
  const leaving = useRef(false);

  useEffect(() => {
    const follow = () => {
      leaving.current = false;
      setOpen(isMarked());
    };
    window.addEventListener("popstate", follow);
    return () => window.removeEventListener("popstate", follow);
  }, []);

  return {
    open,
    show() {
      window.history.pushState({ [MARK]: true }, "");
      setOpen(true);
    },
    hide() {
      if (!isMarked()) {
        setOpen(false);
      } else if (!leaving.current) {
        leaving.current = true;
        window.history.back();
      }
    },
  };
}
