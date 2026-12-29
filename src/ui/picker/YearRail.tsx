import { useEffect, useRef, useState } from "react";
import { text } from "../../text.ts";

export interface RailYear {
  year: number;
  /** Element id of the section. */
  id: string;
}

/** Distance from the top of the window, a little below everything that sticks there. */
const READING_LINE = 170;

/** Jumps to a year and shows which one is in view. */
export function YearRail({ years }: { years: readonly RailYear[] }) {
  const rail = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState<string>();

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
  }, [years]);

  useEffect(() => {
    const element = rail.current;
    const button = element?.querySelector<HTMLElement>("[aria-current]");
    if (!element || !button) return;
    element.scrollLeft = button.offsetLeft - (element.clientWidth - button.clientWidth) / 2;
  }, [current]);

  return (
    <nav ref={rail} className="rail" aria-label={text.picker.yearRail}>
      {years.map(({ year, id }) => (
        <button
          key={id}
          type="button"
          aria-current={id === current ? "true" : undefined}
          onClick={() => {
            document.getElementById(id)?.scrollIntoView();
            document.getElementById(`${id}-heading`)?.focus({ preventScroll: true });
          }}
        >
          {year}
        </button>
      ))}
    </nav>
  );
}
