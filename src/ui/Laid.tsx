import { useRef, type ReactNode } from "react";
import { useStay } from "./useStay.ts";

interface LaidProps {
  on: boolean;
  className: string;
  children: ReactNode;
}

/** Something that lies on its place while `on`: it is put down when it comes and lifted off when it goes. */
export function Laid({ on, className, children }: LaidProps) {
  const piece = useRef<HTMLSpanElement>(null);
  const { here, fresh } = useStay(on, piece);
  return (
    here && (
      <span ref={piece} className={`laid ${className}`} data-fresh={fresh} data-away={!on}>
        {children}
      </span>
    )
  );
}
