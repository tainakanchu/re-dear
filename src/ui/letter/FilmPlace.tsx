import type { ReactNode } from "react";
import { useValue } from "../value.ts";
import { filming } from "./film.ts";

/** Shows the letter, or its film while there is one. */
export function FilmPlace({ children }: { children: ReactNode }) {
  const current = useValue(filming);
  if (current.stage === "none" || !current.View) return children;
  return <current.View />;
}
