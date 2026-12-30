import { box, fill } from "../art/draw.ts";
import { motifById } from "../art/motifs.ts";
import { drawScene, type Scene } from "../art/scene.ts";
import { STAMP, stampScene, type StampItem, type StampState } from "../art/stamp.ts";
import { quiet } from "./motion.ts";

/** The drawing on the stamp of a show: its own, or that of its tour. */
export const motifOf = ({ motif, tour }: StampItem): string => motif ?? tour?.motif ?? "";

/**
 * A stamp without its lettering. The page sets city and date as text of its own, because at this
 * size the printed ones would be too small to read.
 */
function unlettered(motif: string, state: StampState): Scene {
  const scene = stampScene({ id: motif, date: "", city: "", name: "", motif }, state);
  return { ...scene, shapes: scene.shapes.filter(({ kind }) => kind !== "text") };
}

const stamps = new Map<string, Scene>();

/** The stamp with this drawing. All of them share one scene. */
export function stampPicture(motif: string): Scene {
  let scene = stamps.get(motif);
  if (!scene) {
    scene = unlettered(motif, "on");
    stamps.set(motif, scene);
  }
  return scene;
}

interface StampParts {
  stamp: Scene;
  shadow: Scene;
}

const parts = new Map<string, StampParts>();

/** The same in two parts, so that the stamp can be lifted off its shadow. */
export function stampParts(motif: string): StampParts {
  let both = parts.get(motif);
  if (!both) {
    const { shapes, ...size } = stampPicture(motif);
    both = { stamp: { ...size, shapes: shapes.slice(1) }, shadow: { ...size, shapes: shapes.slice(0, 1) } };
    parts.set(motif, both);
  }
  return both;
}

const printed = new Set<string>();

/**
 * The pale prints of empty places, as in a stamp album: one small bitmap per drawing, set as the
 * background of the place in every [data-print] with its name. The list can have hundreds of places,
 * so none of them carries a drawing of its own.
 */
export async function printPlaces(motifs: Iterable<string>): Promise<void> {
  // An element, because Safari before version 16.4 cannot make a sheet without one.
  const rules = document.head.appendChild(document.createElement("style"));
  const scale = Math.min(3, Math.max(2, Math.ceil(window.devicePixelRatio)));
  for (const motif of motifs) {
    if (printed.has(motif)) continue;
    printed.add(motif);
    await quiet();
    // One per task, so that the page can answer in between.
    await new Promise((resolve) => setTimeout(resolve));
    const canvas = document.createElement("canvas");
    canvas.width = STAMP.width * scale;
    canvas.height = STAMP.height * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // The dashed edge is left to the page, which draws it sharp at every size.
    const shapes = unlettered(motif, "slot").shapes.filter((shape) => shape.kind !== "path" || !shape.dash);
    drawScene(ctx, { ...STAMP, shapes }, { x: 0, y: 0, scale });
    rules.sheet?.insertRule(`[data-print="${motif}"]::before { background-image: url("${canvas.toDataURL()}") }`);
  }
}

const SIDE = 100;
const drawings = new Map<string, Scene>();

/** The drawing of a tour by itself, as a square. */
export function motifPicture(motif: string): Scene {
  let scene = drawings.get(motif);
  if (!scene) {
    const { ground, shapes } = motifById(motif);
    scene = { width: SIDE, height: SIDE, shapes: [fill(ground, box(0, 0, SIDE, SIDE)), ...shapes] };
    drawings.set(motif, scene);
  }
  return scene;
}
