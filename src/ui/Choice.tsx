import { useId, type CSSProperties, type ReactNode } from "react";
import { useMark } from "./useMark.ts";

interface ChoiceProps<T extends string> {
  label: string;
  /** Leaves the label to screen readers where the options speak for themselves. */
  quietLabel?: boolean;
  /** Two or three options side by side as one switch, whose field slides to the chosen one. */
  sliding?: boolean;
  options: readonly { value: T; label: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

/** One of a few, as radio buttons: arrow keys and names come with the browser. */
export function Choice<T extends string>(props: ChoiceProps<T>) {
  const { label, quietLabel, sliding, options, value, onChange, className } = props;
  const name = useId();
  const at = options.findIndex((option) => option.value === value);
  const mark = useMark(at);
  return (
    <div className={className} role="radiogroup" aria-labelledby={`${name}label`}>
      <span id={`${name}label`} className={quietLabel ? "for-readers" : "field-label"}>
        {label}
      </span>
      <div className={sliding ? "choice switch" : "choice"}>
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
        {sliding && <span ref={mark} className="switch-mark" style={{ "--at": at + 1 } as CSSProperties} />}
      </div>
    </div>
  );
}
