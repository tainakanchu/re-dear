import { showById, tourById } from "../../../shared/data.ts";
import { imageSize, loadLetterFonts, renderLetter, type LetterOptions } from "../../art/letter.ts";
import { selectionItems, type SelectionItem } from "../../lib/picker.ts";
import { buildCaption } from "../../share/caption.ts";
import {
  copyText,
  saveImage,
  shareImage,
  type CopyResult,
  type SaveResult,
  type ShareResult,
} from "../../share/image.ts";
import { store } from "../../state/index.ts";
import { createValue } from "../value.ts";

export type Options = LetterOptions & { items: readonly SelectionItem[] };

export interface Letter {
  options: Options;
  /** What has to be added before there is a picture to send. */
  missing: "stamp" | "photo" | null;
  /** The finished picture of exactly these options; null until it is made. */
  png: Blob | null;
  /** Making it takes long enough to be worth a word. */
  slow: boolean;
  failed: boolean;
  /** Goes up when web fonts arrive: what was drawn before has to be drawn again. */
  fonts: number;
  /** How the last attempts to send this letter went. */
  shared: ShareResult | null;
  saved: SaveResult | null;
  copied: CopyResult | null;
}

// Long enough for a run of taps to end in one picture.
const SETTLE_MS = 600;
const SLOW_MS = 800;

const siteLabel = (import.meta.env.VITE_SITE_URL ?? "").replace(/^https?:\/\//, "").replace(/\/$/, "");

let photo: ImageBitmap | undefined;
let coverStampIds: readonly string[] | undefined;

function read(fonts: number): Letter {
  const { shows, own, name, design, size } = store.getState();
  const items = selectionItems({ shows, own }, { showById, tourById });
  return {
    options: { items, name, design, size, photo, coverStampIds, siteLabel },
    missing: items.length === 0 ? "stamp" : design === "cover" && !photo ? "photo" : null,
    png: null,
    slow: false,
    failed: false,
    fonts,
    shared: null,
    saved: null,
    copied: null,
  };
}

/** The letter as it stands, with the picture of it that is kept ready to send. */
export const letter = createValue<Letter>(read(0));

/** Leaves the letter alone when it has changed since `options`. */
function report(options: Options, news: Partial<Letter>): void {
  const current = letter.get();
  if (current.options === options) letter.set({ ...current, ...news });
}

let settling: ReturnType<typeof setTimeout> | undefined;
/** The last picture was drawn before all of its fonts were there. */
let inSubstitutes = false;
// One for all pictures: some phones are slow to give the memory of a canvas back.
const canvas = document.createElement("canvas");

async function make(options: Options): Promise<void> {
  const dawdling = setTimeout(() => report(options, { slow: true }), SLOW_MS);
  try {
    inSubstitutes = !(await loadLetterFonts(options));
    Object.assign(canvas, imageSize(options.size));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("No canvas");
    renderLetter(ctx, options);
    const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    report(options, { png, failed: png === null, slow: false });
  } catch {
    report(options, { failed: true, slow: false });
  } finally {
    clearTimeout(dawdling);
  }
}

function refresh(): void {
  const next = read(letter.get().fonts);
  letter.set(next);
  clearTimeout(settling);
  if (!next.missing) settling = setTimeout(() => void make(next.options), SETTLE_MS);
}

export function setPhoto(next: ImageBitmap | undefined): void {
  photo = next;
  refresh();
}

export function setCoverStamps(ids: readonly string[]): void {
  coverStampIds = ids;
  refresh();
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
  return shared;
}

export async function save(): Promise<void> {
  const { options, png } = letter.get();
  if (png) report(options, { saved: await saveImage(png, filename(options)), copied: null });
}

export const captionOf = ({ items }: Options): string => buildCaption(items);

export async function copyCaption(): Promise<void> {
  const { options, missing } = letter.get();
  if (missing !== "stamp") report(options, { copied: await copyText(captionOf(options)), saved: null });
}

let seen = store.getState();
store.subscribe(() => {
  const state = store.getState();
  const changed = (["shows", "own", "name", "design", "size"] as const).some((key) => state[key] !== seen[key]);
  seen = state;
  if (changed) refresh();
});

document.fonts.addEventListener("loadingdone", ({ fontfaces }) => {
  if (fontfaces.length === 0) return;
  letter.set({ ...letter.get(), fonts: letter.get().fonts + 1 });
  if (inSubstitutes) refresh();
});

refresh();
