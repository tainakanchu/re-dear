import { useLayoutEffect, useState, type RefObject } from "react";
import { stillness } from "./motion.ts";

interface Stay {
  /** Goes on being true until the element has moved away. */
  here: boolean;
  /** It came, or will come, while the page was open: only then it comes with a movement. */
  fresh: boolean;
}

/** For what moves away before it is gone. */
export function useStay(wanted: boolean, element: RefObject<Element | null>): Stay {
  const [here, setHere] = useState(wanted);
  const [fresh, setFresh] = useState(!wanted);
  if (wanted && !here) setHere(true);
  if (!wanted && !fresh) setFresh(true);

  useLayoutEffect(() => {
    if (wanted || !here) return;
    let waiting = true;
    void stillness(element.current).then(() => {
      if (waiting) setHere(false);
    });
    return () => {
      waiting = false;
    };
  }, [wanted, here, element]);

  return { here, fresh };
}
