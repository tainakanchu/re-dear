import type { CSSProperties, ReactNode } from "react";
import { SceneSvg } from "../art/SceneSvg.tsx";
import { stampTilt, type StampItem } from "../art/stamp.ts";
import { formatDate } from "../lib/format.ts";
import { Laid } from "./Laid.tsx";
import { motifOf, stampParts } from "./stampPicture.ts";

interface StampFaceProps {
  item: StampItem;
  /** What stands above the date. */
  title: ReactNode;
  on: boolean;
}

/** An empty place with its pale print, or the stamp stuck on it. Goes into a button of class "stamp". */
export function StampFace({ item, title, on }: StampFaceProps) {
  const motif = motifOf(item);
  const { stamp, shadow } = stampParts(motif);
  return (
    <span
      className="stamp-paper"
      data-print={motif}
      data-stamp={item.id}
      style={{ "--tilt": `${stampTilt(item.id)}deg` } as CSSProperties}
    >
      <Laid on={on} className="stamp-picture">
        <span className="stamp-shadow">
          <SceneSvg scene={shadow} />
        </span>
        <SceneSvg scene={stamp} />
      </Laid>
      <span className="stamp-title">{title}</span>{" "}
      <span className="stamp-date">{formatDate(item.date)}</span>
    </span>
  );
}
