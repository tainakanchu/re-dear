import { Fragment } from "react";
import { clauses, occasionApart } from "../../lib/phrases.ts";

/**
 * Keeps clauses and names on one line for as long as they fit, where browsers would break Chinese
 * after any character. A name is divided before what the evening is, and whatever is still too long
 * evenly, so that no single character is left over.
 */
export function Clauses({ children }: { children: string }) {
  return clauses(children).map((part, i) =>
    i % 2 === 0 ? (
      <Fragment key={i}>
        {occasionApart(part ?? "").map((piece, j) => (
          <span key={j} className="clause">
            {piece}
          </span>
        ))}
      </Fragment>
    ) : (
      part
    ),
  );
}
