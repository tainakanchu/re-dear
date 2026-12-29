import type { CSSProperties } from "react";
import { SceneSvg } from "../art/SceneSvg.tsx";
import { stampTilt, type StampItem } from "../art/stamp.ts";
import { formatDate } from "../lib/format.ts";
import { motifOf, stampPicture } from "./stampPicture.ts";

interface StampFaceProps {
  item: StampItem;
  /** What stands above the date. */
  title: string;
  on: boolean;
}

/** An empty place with its pale print, or the stamp stuck on it. Goes into a button of class "stamp". */
export function StampFace({ item, title, on }: StampFaceProps) {
  const motif = motifOf(item);
  return (
    <span
      className="stamp-paper"
      data-print={on ? undefined : motif}
      style={{ "--tilt": `${stampTilt(item.id)}deg` } as CSSProperties}
    >
      {on && <SceneSvg scene={stampPicture(motif)} />}
      <span className="stamp-title">{title}</span>{" "}
      <span className="stamp-date">{formatDate(item.date)}</span>
    </span>
  );
}
