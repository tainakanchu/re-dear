/**
 * "save-first" (a phone) and "open-on-phone" (a computer) mean this browser cannot share files:
 * show how to get the picture into Instagram. "cancelled": the person closed the share sheet.
 */
export type ShareResult = "shared" | "cancelled" | "save-first" | "open-on-phone" | "failed";

/**
 * "download": handed to the browser, which does not report back, and some in-app browsers ignore it,
 * so keep the long-press hint in view.
 */
export type SaveResult = "download" | "failed";

export type CopyResult = "copied" | "failed";

// Long enough for a slow browser to have read the file.
const REVOKE_AFTER_MS = 60_000;

const pngFile = (blob: Blob, filename: string) => new File([blob], filename, { type: "image/png" });

const isAbort = (error: unknown) => error instanceof Error && error.name === "AbortError";

function canShare(data: ShareData): boolean {
  return typeof navigator.share === "function" && (navigator.canShare?.(data) ?? false);
}

// iPadOS calls itself a Mac; a Mac has no touch points.
export const isAppleMobile = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);

export const isPhone = () => /Android/.test(navigator.userAgent) || isAppleMobile();

/** A browser built into another Android app: it has no Web Share, unlike every real one, and cannot save pictures either. */
export const isInsideApp = () => /Android/.test(navigator.userAgent) && typeof navigator.share !== "function";

let lastShare = -Infinity;

/** Goes by the kind of the file, not by what is in it. */
export const canShareFile = (file: File): boolean => canShare({ files: [file] });

export const canShareImage = (): boolean => canShareFile(pngFile(new Blob(["x"]), "x.png"));

/**
 * Call straight from the tap with a file that is ready: nothing may be awaited first.
 * Only the file is passed: Instagram is not offered when text or a link comes with it.
 */
export async function shareFile(file: File): Promise<ShareResult> {
  const data = { files: [file] };
  if (!canShare(data)) return isPhone() ? "save-first" : "open-on-phone";
  const doubleTap = performance.now() - lastShare < 3000;
  if (!doubleTap) lastShare = performance.now();
  try {
    await navigator.share(data);
    return "shared";
  } catch (error) {
    // Safari refuses a second tap while its share sheet is opening. Refused later, the sheet is stuck: say so.
    const opening = doubleTap && error instanceof Error && error.name === "InvalidStateError";
    return isAbort(error) || opening ? "cancelled" : "failed";
  }
}

export const shareImage = (blob: Blob, filename: string): Promise<ShareResult> => shareFile(pngFile(blob, filename));

function download(file: File): void {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_AFTER_MS);
}

export function saveFile(file: File): SaveResult {
  try {
    download(file);
    return "download";
  } catch {
    return "failed";
  }
}

export const saveImage = (blob: Blob, filename: string): SaveResult => saveFile(pngFile(blob, filename));

export async function copyText(text: string): Promise<CopyResult> {
  try {
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    return "failed";
  }
}
