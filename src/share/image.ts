/**
 * "save-first" (a phone) and "open-on-phone" (a computer) mean this browser cannot share files:
 * show how to get the picture into Instagram. "cancelled": the person closed the share sheet.
 */
export type ShareResult = "shared" | "cancelled" | "save-first" | "open-on-phone" | "failed";

/**
 * "saved": the host confirmed it. "download": handed to the browser, which does not report back,
 * and some in-app browsers ignore it, so keep the long-press hint in view.
 */
export type SaveResult = "saved" | "download" | "cancelled" | "failed";

export type CopyResult = "copied" | "failed";

/** What a claude.ai artifact offers, where plain download links are blocked. */
interface ClaudeHost {
  use(name: "downloads"): Promise<{ save(file: { filename: string; data: Blob }): Promise<unknown> } | null>;
}

// Long enough for a slow browser to have read the file.
const REVOKE_AFTER_MS = 60_000;

const pngFile = (blob: Blob, filename: string) => new File([blob], filename, { type: "image/png" });

const isAbort = (error: unknown) => error instanceof Error && error.name === "AbortError";

function canShare(data: ShareData): boolean {
  return typeof navigator.share === "function" && (navigator.canShare?.(data) ?? false);
}

// iPadOS calls itself a Mac; a Mac has no touch points.
const isPhone = () =>
  /Android|iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);

export function canShareImage(): boolean {
  return canShare({ files: [pngFile(new Blob(["x"]), "x.png")] });
}

/**
 * Call straight from the tap with an already rendered image: nothing may be awaited first.
 * Only the file is passed: Instagram is not offered when text or a link comes with it.
 */
export async function shareImage(blob: Blob, filename: string): Promise<ShareResult> {
  const data = { files: [pngFile(blob, filename)] };
  if (!canShare(data)) return isPhone() ? "save-first" : "open-on-phone";
  try {
    await navigator.share(data);
    return "shared";
  } catch (error) {
    return isAbort(error) ? "cancelled" : "failed";
  }
}

function download(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_AFTER_MS);
}

export async function saveImage(blob: Blob, filename: string): Promise<SaveResult> {
  try {
    const { claude } = window as Window & { claude?: ClaudeHost };
    const downloads = await claude?.use("downloads");
    if (downloads) {
      await downloads.save({ filename, data: blob });
      return "saved";
    }
    download(blob, filename);
    return "download";
  } catch (error) {
    return isAbort(error) ? "cancelled" : "failed";
  }
}

export async function copyText(text: string): Promise<CopyResult> {
  try {
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    return "failed";
  }
}
