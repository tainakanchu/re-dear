import { useEffect, useState, type CSSProperties } from "react";
import { text } from "../../text.ts";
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

/** Beside the list on wide screens: jumps to a year and shows which one is in view. */
export function YearRail({ years, complete, onJump }: YearRailProps) {
  const [current, setCurrent] = useState<string>();
  const at = years.findIndex(({ id }) => id === current);
  const line = useMark(at);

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
      // Only what is below that line: the first year in there is the one being read.
      { rootMargin: `-${READING_LINE}px 0px 0px` },
    );
    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, [years, complete]);

  return (
    <nav className="rail" aria-label={text.picker.yearRail}>
      {years.map(({ year, id }, i) => (
        <button key={id} type="button" aria-current={i === at ? "true" : undefined} onClick={() => onJump(id)}>
          {year}
        </button>
      ))}
      {at >= 0 && <span ref={line} className="rail-line" style={{ "--at": at } as CSSProperties} />}
    </nav>
  );
}
