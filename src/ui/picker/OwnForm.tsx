import { useId, useState, type FormEvent } from "react";
import { LIMITS, OWN_MOTIFS, type OwnMotif } from "../../../shared/types.ts";
import { SceneSvg } from "../../art/SceneSvg.tsx";
import { checkOwnShow, OWN_DATES, type OwnShowError, type OwnShowInput } from "../../lib/own.ts";
import { text } from "../../text.ts";
import { Choice } from "../Choice.tsx";
import { stampPicture } from "../stampPicture.ts";

interface OwnFormProps {
  heading: string;
  submitLabel: string;
  start: OwnShowInput;
  onSubmit: (input: OwnShowInput) => void;
  onCancel: () => void;
}

const { own } = text;

const motifs = OWN_MOTIFS.map((value) => ({
  value,
  label: (
    <>
      <SceneSvg scene={stampPicture(value)} />
      {own.motifs[value]}
    </>
  ),
}));

const range = (first: number, last: number) =>
  Array.from({ length: last - first + 1 }, (_, i) => String(first + i).padStart(2, "0"));

const years = range(Number(OWN_DATES.min.slice(0, 4)), Number(OWN_DATES.max.slice(0, 4))).reverse();
const months = range(1, 12);

/** Only a name and a year are needed. Plain lists, because date wheels are tedious ten years back. */
export function OwnForm({ heading, submitLabel, start, onSubmit, onCancel }: OwnFormProps) {
  const id = useId();
  const [errors, setErrors] = useState<readonly OwnShowError[]>([]);
  const [[year = "", month = "", day = ""], setDate] = useState(start.date.split("-"));
  const [motif, setMotif] = useState<OwnMotif>(start.motif);
  // Without a year, February has all the days it can have.
  const days = month === "" ? [] : range(1, new Date(Date.UTC(Number(year || 2024), Number(month), 0)).getUTCDate());

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const field = (name: string) => String(data.get(name) ?? "");
    const date = ["year", "month", "day"].map(field).filter(Boolean).join("-");
    const checked = checkOwnShow({ date, title: field("title"), city: field("city"), motif });
    setErrors(checked.errors);
    if (checked.errors.length === 0) onSubmit(checked.value);
    else form.querySelector<HTMLElement>(checked.errors.some((error) => error.startsWith("title")) ? "input" : "select")?.focus();
  }

  const explain = (field: string, ...kinds: OwnShowError[]) => {
    const kind = kinds.find((candidate) => errors.includes(candidate));
    return {
      field: kind && { "aria-invalid": true, "aria-describedby": `${id}${field}` },
      message: kind && (
        <span className="problem" id={`${id}${field}`}>
          {own.errors[kind]}
        </span>
      ),
    };
  };
  const title = explain("title", "titleRequired", "titleLong");
  const date = explain("date", "date", "dateRange");

  return (
    <form className="own-form" noValidate aria-labelledby={`${id}heading`} onSubmit={submit}>
      <h3 id={`${id}heading`}>{heading}</h3>
      <label>
        <span className="field-label">{own.titleLabel}</span>
        <input
          type="text"
          name="title"
          defaultValue={start.title}
          maxLength={LIMITS.ownTitle}
          placeholder={own.titlePlaceholder}
          autoComplete="off"
          autoFocus={start.title === ""}
          {...title.field}
        />
        {title.message}
      </label>
      <div role="group" aria-labelledby={`${id}date-label`}>
        <p className="field-label" id={`${id}date-label`}>
          {own.dateLabel} <span className="hint">{own.dateHint}</span>
        </p>
        <div className="own-date">
          <select
            name="year"
            aria-label={own.year}
            value={year}
            autoFocus={start.title !== ""}
            {...date.field}
            onChange={(event) => setDate([event.target.value, month, day])}
          >
            <Options empty={own.year} values={years} />
          </select>
          <select
            name="month"
            aria-label={own.month}
            value={month}
            onChange={(event) => setDate([year, event.target.value, day])}
          >
            <Options empty={own.month} values={months} />
          </select>
          {month !== "" && (
            <select
              name="day"
              aria-label={own.day}
              value={days.includes(day) ? day : ""}
              onChange={(event) => setDate([year, month, event.target.value])}
            >
              <Options empty={own.day} values={days} />
            </select>
          )}
        </div>
        {date.message}
      </div>
      <label>
        <span className="field-label">{own.cityLabel}</span>
        <input
          type="text"
          name="city"
          defaultValue={start.city}
          maxLength={LIMITS.ownCity}
          placeholder={own.cityPlaceholder}
          autoComplete="off"
        />
      </label>
      <Choice className="own-motifs" label={own.motifLabel} options={motifs} value={motif} onChange={setMotif} />
      <div className="own-form-buttons">
        <button type="submit" className="button">
          {submitLabel}
        </button>
        <button type="button" className="text-button" onClick={onCancel}>
          {text.common.cancel}
        </button>
      </div>
    </form>
  );
}

/** 2019 年, 5 月, 4 日, after a first choice that leaves it open. */
function Options({ empty, values }: { empty: string; values: readonly string[] }) {
  return (
    <>
      <option value="">{empty}</option>
      {values.map((value) => (
        <option key={value} value={value}>
          {Number(value)} {empty}
        </option>
      ))}
    </>
  );
}
