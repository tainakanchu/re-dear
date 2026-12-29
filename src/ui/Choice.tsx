import { useId, type ReactNode } from "react";

interface ChoiceProps<T extends string> {
  label: string;
  /** Leaves the label to screen readers where the options speak for themselves. */
  quietLabel?: boolean;
  options: readonly { value: T; label: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

/** One of a few, as radio buttons: arrow keys and names come with the browser. */
export function Choice<T extends string>({ label, quietLabel, options, value, onChange, className }: ChoiceProps<T>) {
  const name = useId();
  return (
    <div className={className} role="radiogroup" aria-labelledby={`${name}label`}>
      <span id={`${name}label`} className={quietLabel ? "for-readers" : "field-label"}>
        {label}
      </span>
      <div className="choice">
        {options.map((option) => (
          <label key={option.value}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={(event) => {
                // Where the options scroll sideways, the ones beyond the edge come into reach.
                event.currentTarget.scrollIntoView({ block: "nearest", inline: "center" });
                onChange(option.value);
              }}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
