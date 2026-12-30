import { memo } from "react";
import type { YearGroup } from "../../lib/picker.ts";
import { Rows } from "./Rows.tsx";
import { Sheet } from "./Sheet.tsx";
import { Single } from "./Single.tsx";

interface YearProps {
  id: string;
  group: YearGroup;
}

export const Year = memo(function Year({ id, group }: YearProps) {
  return (
    <section className="year" id={id}>
      <h3 id={`${id}-heading`} tabIndex={-1}>
        {group.year}
      </h3>
      {group.tours.map((sheet) => {
        // By all its stops: a tour does not turn into a single show because a search hides the others.
        const [only, ...others] = sheet.stops;
        return only && others.length === 0 ? (
          <Single key={sheet.key} show={only} tour={sheet.tour} />
        ) : (
          <Sheet key={sheet.key} sheet={sheet} />
        );
      })}
      {group.rows.map((rows) => (
        <Rows key={rows.category} year={group.year} group={rows} />
      ))}
    </section>
  );
});
