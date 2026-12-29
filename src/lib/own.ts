import { LIMITS, type OwnShow } from "../../shared/types.ts";

export type OwnShowInput = Omit<OwnShow, "id">;

export type OwnShowError = "date" | "dateRange" | "titleRequired" | "titleLong" | "cityLong";

/** The ten years the page is about. */
export const OWN_DATES = { min: "2016-01-01", max: "2026-12-24" } as const;

export function truncate(text: string, limit: number): string {
  return [...text].slice(0, limit).join("");
}

const clean = (text: string) => text.replace(/\s+/gu, " ").replace(/\p{Cc}/gu, "").trim();

/** The first day a date can mean: 2019 and 2019-05 stand for shows whose day is forgotten. */
const firstDay = (date: string) => `${date}-01-01`.slice(0, 10);

const isDate = (date: string) => {
  if (!/^\d{4}(-\d{2}){0,2}$/.test(date)) return false;
  const day = firstDay(date);
  const time = Date.parse(`${day}T00:00:00Z`);
  // The round trip rejects days such as 30 February.
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(day);
};

/** `value` is the input as it would be stored; it is only usable when `errors` is empty. */
export function checkOwnShow(input: OwnShowInput): { value: OwnShowInput; errors: OwnShowError[] } {
  const value = { ...input, title: clean(input.title), city: clean(input.city) };
  const errors: OwnShowError[] = [];
  const day = firstDay(value.date);
  if (!isDate(value.date)) errors.push("date");
  else if (day < OWN_DATES.min || day > OWN_DATES.max) errors.push("dateRange");
  if (value.title === "") errors.push("titleRequired");
  else if ([...value.title].length > LIMITS.ownTitle) errors.push("titleLong");
  if ([...value.city].length > LIMITS.ownCity) errors.push("cityLong");
  return { value, errors };
}
