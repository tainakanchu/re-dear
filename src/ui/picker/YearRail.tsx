import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { text } from "../../text.ts";
import { comeFrom } from "../motion.ts";
import { useMark } from "../useMark.ts";

export interface RailYear {
  year: number;
  /** Element id of the section. */
  id: string;
}

/** Distance from the top of the window, a little below everything that sticks there. */
const READING_LINE = 170;

interface YearRailProps {
  years: readonly RailYear[];
  /** Whether all of them are on the page by now. */
  complete: boolean;
  onJump: (id: string) => void;
}

/** Jumps to a year and shows which one is in view. */
export function YearRail({ years, complete, onJump }: YearRailProps) {
  const rail = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState<string>();
  const at = years.findIndex(({ id }) => id === current);
  const line = useMark(at);
  const centred = useRef(false);

  useEffect(() => {
    const sections = years.flatMap(({ id }) => document.getElementById(id) ?? []);
    const inView = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) inView.add(target.id);
          else inView.delete(target.id);
        }
        const first = years.find(({ id }) => inView.has(id));
        if (first) setCurrent(first.id);
      },
      // Shrinks the window to that line: the year that crosses it is the one being read.
      { rootMargin: `-${READING_LINE}px 0px ${READING_LINE + 1 - window.innerHeight}px 0px` },
    );
    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, [years, complete]);

  // The years glide to the middle together with the line below the current one, so that both come to rest as one.
  useLayoutEffect(() => {
    const element = rail.current;
    const strip = element?.firstElementChild;
    const button = strip?.children[at];
    if (!element || !(strip instanceof HTMLElement) || !(button instanceof HTMLElement)) return;
    const before = element.scrollLeft;
    element.scrollLeft = strip.offsetLeft + button.offsetLeft - (element.clientWidth - button.clientWidth) / 2;
    if (centred.current) comeFrom(strip, element.scrollLeft - before, 0);
    centred.current = true;
  }, [at]);

  return (
    <nav ref={rail} className="rail" aria-label={text.picker.yearRail}>
      <div className="rail-years">
        {years.map(({ year, id }, i) => (
          <button
            key={id}
            type="button"
            aria-current={i === at ? "true" : undefined}
            onClick={() => onJump(id)}
          >
            {year}
          </button>
        ))}
        {at >= 0 && <span ref={line} className="rail-line" style={{ "--at": at } as CSSProperties} />}
      </div>
    </nav>
  );
}
