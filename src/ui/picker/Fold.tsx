import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useStay } from "../useStay.ts";
import { unfold } from "./unfold.ts";

interface FoldProps {
  id?: string;
  open: boolean;
  children: ReactNode;
}

/** Opens and closes in height. What is in it is on the page only as long as some of it can be seen. */
export function Fold({ id, open, children }: FoldProps) {
  const room = useRef<HTMLDivElement>(null);
  /** How much of it can be seen, in px. */
  const seen = useRef(open ? Infinity : 0);
  const { here, fresh } = useStay(open, room);

  useLayoutEffect(() => {
    const movement = room.current && unfold(room.current, open, seen.current);
    seen.current = open ? Infinity : 0;
    return () => {
      seen.current = movement?.seen() ?? seen.current;
      movement?.stop();
    };
  }, [open]);

  return (
    <div ref={room} id={id} className="room" hidden={!here} inert={!open} data-away={!open} data-fresh={fresh}>
      {here && (
        <div className="room-edge">
          <div className="room-inside">{children}</div>
        </div>
      )}
    </div>
  );
}
