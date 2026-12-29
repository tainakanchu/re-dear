import { clauses } from "../../lib/phrases.ts";

/**
 * Keeps clauses and names on one line for as long as they fit, where browsers would break Chinese
 * after any character. One that is too long is divided evenly, so that no single character is left over.
 */
export function Clauses({ children }: { children: string }) {
  return clauses(children).map((part, i) =>
    i % 2 === 0 ? (
      <span key={i} className="clause">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
