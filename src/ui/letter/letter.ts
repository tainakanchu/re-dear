import { showById, tourById } from "../../../shared/data.ts";
import { imageSize, loadLetterFonts, renderLetter, type LetterOptions } from "../../art/letter.ts";
import { fiveOf, keptOf } from "../../lib/five.ts";
import { selectionItems, type SelectionItem } from "../../lib/picker.ts";
import { buildCaption } from "../../share/caption.ts";
import { copyText, isPhone, saveImage, shareImage, type SaveResult, type ShareResult } from "../../share/image.ts";
import { store } from "../../state/index.ts";
import { text } from "../../text.ts";
import { quiet } from "../motion.ts";
import { at, say } from "../quiet.ts";
import { createValue } from "../value.ts";
import { freePlaces } from "./five.ts";
import { readPhoto } from "./photo.ts";

export type Options = LetterOptions & {
  items: readonly SelectionItem[];
  missed: readonly SelectionItem[];
  /** Everything that is selected, oldest first; the letter may hold only five of it. */
  selected: readonly SelectionItem[];
};

export interface Letter {
  options: Options;
  /** What has to be added before there is a picture to send. */
  missing: "stamp" | "photo" | null;
  /** The finished picture of exactly these options; null until it is made. */
  png: Blob | null;
  /** Making it takes long enough to be worth a word. */
  slow: boolean;
  failed: boolean;
  /** How the last attempts to send this letter went. */
  shared: ShareResult | null;
  saved: SaveResult | null;
  /** The caption could not be copied, so it has to be there to be copied by hand. */
  copyFailed: boolean;
}

// Long enough for a run of taps to end in one picture.
const SETTLE_MS = 600;
const SLOW_MS = 800;
/** After this long a picture in substitute fonts is better than none. */
const PATIENCE_MS = 8000;
/** Fonts that take longer are still worth drawing again. */
export const LATE_MS = 600_000;

const siteLabel = (import.meta.env.VITE_SITE_URL ?? "").replace(/^https?:\/\//, "").replace(/\/$/, "");

let photo: ImageBitmap | undefined;

function read(): Letter {
  const state = store.getState();
  const { shows, own, name, design, size, amount } = state;
  const sources = { showById, tourById };
  const selected = selectionItems({ shows, own }, sources);
  const five = fiveOf(state);
  // The cover has no room for more.
  const items = amount === "all" && design !== "cover" ? selected : selected.filter(({ id }) => five.includes(id));
  const kept = freePlaces({ design, items }) > 0 ? keptOf(state) : [];
  const missed = selectionItems({ shows: kept, own: [] }, sources);
  return {
    options: { items, missed, selected, name, design, size, photo, siteLabel },
    missing: items.length === 0 ? "stamp" : design === "cover" && !photo ? "photo" : null,
    png: null,
    slow: false,
    failed: false,
    shared: null,
    saved: null,
    copyFailed: false,
  };
}

/** The letter as it stands, with the picture of it that is kept ready to send. */
export const letter = createValue<Letter>(read());

/** The letter as the page itself shows it. */
export const letterOnPage = createValue(letter.get());

let hidden = false;

function follow(): void {
  if (!hidden) letterOnPage.set(letter.get());
}

letter.subscribe(follow);

/** While the sheet lies over the page, the letters behind it wait: drawing them would only hold up the one on it. */
export function hidePage(next: boolean): void {
  hidden = next;
  follow();
}

/** Something else every time the letter has gone out to another app. */
export const sent = createValue<object | null>(null);

/** Leaves the letter alone when it has changed since `options`. */
function report(options: Options, news: Partial<Letter>): void {
  const current = letter.get();
  if (current.options === options) letter.set({ ...current, ...news });
}

let settling: ReturnType<typeof setTimeout> | undefined;
/** The last picture could not wait for its fonts: whatever stalls must not hold up every change for as long again. */
let stalled = false;
// One for all pictures: some phones are slow to give the memory of a canvas back.
const canvas = document.createElement("canvas");

async function make(options: Options): Promise<void> {
  await quiet();
  if (letter.get().options !== options) return;
  const fonts = loadLetterFonts(options, LATE_MS);
  const patience = new Promise<true>((resolve) => setTimeout(resolve, stalled ? 1500 : PATIENCE_MS, true));
  const dawdling = setTimeout(() => report(options, { slow: true }), SLOW_MS);
  let late = false;
  try {
    late = stalled = await Promise.race([fonts.then(() => false), patience]);
    if (letter.get().options !== options) return;
    Object.assign(canvas, imageSize(options.size));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("No canvas");
    renderLetter(ctx, options);
    const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    // The phone has taken the canvas away in the meantime, and the picture is empty. Safari cannot tell.
    if (ctx.isContextLost?.()) return;
    report(options, { png, failed: png === null, slow: false });
  } catch {
    report(options, { failed: true, slow: false });
  } finally {
    clearTimeout(dawdling);
  }
  if (!late) return;
  await fonts;
  if (letter.get().options === options) refresh();
}

function refresh(): void {
  const next = read();
  letter.set(next);
  clearTimeout(settling);
  if (!next.missing) settling = setTimeout(() => void make(next.options), SETTLE_MS);
}

canvas.oncontextrestored = () => {
  if (!letter.get().png) refresh();
};

/** Counts the choices: a large photo can finish after the one chosen next, or after it was taken away. */
let choice = 0;

export function setPhoto(next: ImageBitmap | undefined): void {
  choice++;
  photo = next;
  refresh();
}

/** False when a later choice has overtaken this one. Rejects when the file is no picture. */
export async function choosePhoto(file: Blob): Promise<boolean> {
  const mine = ++choice;
  const next = await readPhoto(file).catch((error: unknown) => {
    if (mine !== choice) return null;
    throw error;
  });
  if (mine !== choice) {
    next?.close();
    return false;
  }
  if (next) setPhoto(next);
  return true;
}

const filename = ({ size }: Options) => `re-dear-${size}.png`;

/** Has to be called straight from the tap. */
export async function share(): Promise<ShareResult | null> {
  const { options, png } = letter.get();
  if (!png) {
    report(options, { slow: true });
    return null;
  }
  const shared = await shareImage(png, filename(options));
  report(options, { shared });
  if (shared === "shared") sent.set({});
  return shared;
}

export function save(): void {
  const { options, png } = letter.get();
  if (!png) return;
  const saved = saveImage(png, filename(options));
  report(options, { saved, copyFailed: false });
  // On a phone there is more to say about it, which stays below the button.
  if (saved === "download" && !isPhone()) at("sending", () => say(text.image.downloadStarted));
}

/** It only tells of what can be seen on the letter: anything else would give away how much was left out. */
export const captionOf = ({ items, missed }: Options): string => buildCaption(items, missed);

export async function copyCaption(): Promise<void> {
  const { options, missing } = letter.get();
  if (missing === "stamp") return;
  if ((await copyText(captionOf(options))) === "failed") {
    report(options, { copyFailed: true, saved: null });
    return;
  }
  report(options, { copyFailed: false });
  at("sending", () => say(text.image.copied));
}

let seen = store.getState();
store.subscribe(() => {
  const state = store.getState();
  const keys = ["shows", "own", "favourites", "missed", "name", "design", "size", "amount"] as const;
  const changed = keys.some((key) => state[key] !== seen[key]);
  seen = state;
  if (changed) refresh();
});

refresh();
