/** The film of the letter as it stands. What makes and shows it is only loaded when somebody wants one. */
import { canMakeFilm } from "../../share/h264.ts";
import {
  canShareFile,
  isAppleMobile,
  isInsideApp,
  saveFile,
  shareFile,
  type SaveResult,
  type ShareResult,
} from "../../share/image.ts";
import { createValue } from "../value.ts";
import { letter, type Options } from "./letter.ts";

type View = typeof import("./studio.ts").FilmView;

export type Filming =
  /** There is none; `failed` when the last attempt came to nothing. */
  | { stage: "none"; failed: boolean }
  /** `done` goes from 0 to 1. As long as there is no view, the letter stays in its place. */
  | { stage: "making"; done: number; View: View | null }
  | Ready;

interface Ready {
  stage: "ready";
  video: File;
  still: Blob;
  View: View;
  /** Otherwise it can only be saved. */
  shareable: boolean;
  /** How the last attempt to send it went. */
  shared: ShareResult | null;
  saved: SaveResult | null;
}

const NOTHING: Filming = { stage: "none", failed: false };

export const filming = createValue<Filming>(NOTHING);

/** When the large button and those in the row below it last changed what they do. */
const changed = { large: -Infinity, row: -Infinity };
/** So soon after a change a tap was aimed at what the button did before, or it is the second one of a double tap. */
const AIMING_MS = 500;

function show(next: Filming): void {
  const { stage } = filming.get();
  if (next.stage !== stage) changed.row = performance.now();
  // It sends the picture until there is a film.
  if ((next.stage === "ready") !== (stage === "ready")) changed.large = performance.now();
  filming.set(next);
}

/** Whether a tap was meant for what the button does now. */
export const isMeant = (button: keyof typeof changed, { timeStamp }: { timeStamp: number }): boolean =>
  timeStamp - changed[button] > AIMING_MS;

const filmFile = (video: Blob) => new File([video], "re-dear.mp4", { type: "video/mp4" });

/** Browsers inside other apps often can neither share a film nor save it, and then nobody gets it out of there. */
const sendable = () => canShareFile(filmFile(new Blob(["x"]))) || !(isInsideApp() || isAppleMobile());

/** Whether this browser can write films, and send them; false until it has said so. */
export const filmable = createValue(false);
if (sendable()) void canMakeFilm().then(filmable.set);

/** Seconds without a sign of life after which a phone is taken to be stuck. */
const PATIENCE = 20;
/** The view is told about every step of this size. */
const STEP = 0.02;

let work: AbortController | undefined;
/** What the film shows. */
let content = "";

const contentOf = ({ items, name, design, size }: Options) => JSON.stringify([items, name, design, size]);

/** Calls off what is being made, or puts away what was made. */
export function dropFilm(): void {
  work?.abort();
  work = undefined;
  if (filming.get() !== NOTHING) show(NOTHING);
}

/** Only a finished film is kept for people who come back. */
export function leaveFilm(): void {
  if (filming.get().stage !== "ready") dropFilm();
}

export async function startFilm(): Promise<void> {
  dropFilm();
  const { options } = letter.get();
  const controller = new AbortController();
  work = controller;
  content = contentOf(options);
  show({ stage: "making", done: 0, View: null });

  function fail(): void {
    // It may have been called off, or even begun anew.
    if (work !== controller) return;
    dropFilm();
    show({ stage: "none", failed: true });
  }

  // Counted instead of timed: a phone that was put away for a while has not been silent all that time.
  let silent = 0;
  const watch = setInterval(() => {
    if (document.hidden || ++silent <= PATIENCE) return;
    clearInterval(watch);
    fail();
  }, 1000);
  let told = 0;
  try {
    const { makeFilm, FilmView } = await import("./studio.ts");
    const { video, still } = await makeFilm(options, {
      signal: controller.signal,
      onProgress(done) {
        silent = 0;
        if (work !== controller || (done > 0 && done < 1 && done < told + STEP)) return;
        told = done;
        show({ stage: "making", done, View: FilmView });
      },
    });
    if (work !== controller) return;
    const file = filmFile(video);
    const shareable = canShareFile(file);
    show({ stage: "ready", video: file, still, View: FilmView, shareable, shared: null, saved: null });
  } catch {
    fail();
  } finally {
    clearInterval(watch);
  }
}

/** Leaves the film alone when it has been dropped since. */
function report(video: File, news: Pick<Ready, "shared" | "saved">): void {
  const current = filming.get();
  if (current.stage === "ready" && current.video === video) filming.set({ ...current, ...news });
}

/** Has to be called straight from the tap. */
export async function shareFilm(): Promise<void> {
  const current = filming.get();
  if (current.stage === "ready") report(current.video, { shared: await shareFile(current.video), saved: null });
}

export function saveFilm(): void {
  const current = filming.get();
  if (current.stage === "ready") report(current.video, { saved: saveFile(current.video), shared: null });
}

letter.subscribe(() => {
  // The letter also changes when nothing on it does, for instance when fonts arrive.
  if (filming.get() !== NOTHING && contentOf(letter.get().options) !== content) dropFilm();
});
