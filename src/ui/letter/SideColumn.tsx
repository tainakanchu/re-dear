import { text } from "../../text.ts";
import { ImagePanel } from "./ImagePanel.tsx";

/** On wide screens: the letter beside the list. */
export function SideColumn() {
  return (
    <aside className="side" id="letter" aria-labelledby="letter-heading">
      <h2 id="letter-heading">{text.image.heading}</h2>
      <ImagePanel />
    </aside>
  );
}
