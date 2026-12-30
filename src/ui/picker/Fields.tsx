import { useMemo } from "react";
import { shows } from "../../../shared/data.ts";
import { doorCities, doorYears, type Filters } from "../../lib/picker.ts";
import { text } from "../../text.ts";

interface FieldsProps {
  filters: Filters;
  onFilter: (filters: Partial<Filters>) => void;
}

const { picker } = text;

/** The year and the place to look at. */
export function Fields({ filters: { door, year, city }, onFilter }: FieldsProps) {
  const years = useMemo(() => doorYears(shows, door), [door]);
  const cities = useMemo(() => doorCities(shows, door), [door]);
  return (
    // Otherwise some browsers restore what was chosen when somebody comes back to the page, and the list does not know.
    <form className="fields" autoComplete="off">
      <select
        aria-label={picker.yearLabel}
        value={year ?? ""}
        data-chosen={year !== null}
        onChange={(event) => onFilter({ year: Number(event.target.value) || null })}
      >
        <option value="">{picker.allYears}</option>
        {years.map((value) => (
          <option key={value} value={value}>
            {picker.year(value)}
          </option>
        ))}
      </select>
      <select
        aria-label={picker.cityLabel}
        value={city ?? ""}
        data-chosen={city !== null}
        onChange={(event) => onFilter({ city: event.target.value || null })}
      >
        <option value="">{picker.allCities}</option>
        {cities.map((value) => (
          <option key={value}>{value}</option>
        ))}
      </select>
    </form>
  );
}
