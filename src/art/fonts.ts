/** The web fonts of the stamps and the image, and how to have them ready before drawing on a canvas. */

// The serif is asked for as a range of weights: the files are the same and the stylesheet is half as long.
export const FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Iansui&family=Klee+One:wght@600&family=Nothing+You+Could+Do&family=Noto+Serif+JP:wght@500..700&family=Noto+Serif+TC:wght@500..700&display=swap";

export interface Font {
  /** A CSS font-family list. The second family stands in for characters that the first one lacks. */
  family: string;
  weight: number;
}

// Titles and cities can be Japanese, and a Traditional Chinese serif has no 桜.
const SERIF = '"Noto Serif TC", "Noto Serif JP", "Songti TC", "PMingLiU", serif';

export const fonts = {
  /** City names and titles. */
  bold: { family: SERIF, weight: 700 },
  /** Dates and small print. */
  serif: { family: SERIF, weight: 500 },
  /** Handwriting. Iansui grew out of Klee One, whose semi-bold has the same strokes, so the two mix unnoticed. */
  hand: { family: '"Iansui", "Klee One", "Kaiti TC", "BiauKai", "DFKai-SB", cursive', weight: 400 },
  /** Latin handwriting: the greeting and the closing. */
  latinHand: { family: '"Nothing You Could Do", "Iansui", cursive', weight: 400 },
} as const satisfies Record<string, Font>;

export const cssFont = ({ family, weight }: Font, size: number): string => `${weight} ${size}px ${family}`;

// Advance widths of " " to "~" in Noto Serif TC Bold, in thousandths of the type size.
const ADVANCES = [
  250, 355, 447, 615, 589, 966, 803, 235, 400, 400, 485, 603, 335, 370, 335, 400, 589, 589, 589, 589, 589, 589, 589,
  589, 589, 589, 335, 335, 603, 603, 603, 473, 970, 746, 708, 702, 789, 666, 648, 757, 864, 426, 428, 767, 642, 1001,
  815, 785, 673, 785, 751, 597, 695, 818, 734, 1091, 726, 701, 627, 372, 400, 372, 603, 593, 447, 585, 672, 565, 658,
  572, 402, 596, 687, 349, 335, 651, 355, 1008, 685, 623, 671, 640, 500, 499, 393, 678, 578, 874, 599, 582, 517, 380,
  338, 380, 603,
];

/** Width of a line in Noto Serif TC Bold, in ems. Known without a canvas, so a stamp is the same everywhere. */
export function serifWidth(text: string): number {
  let width = 0;
  for (const char of text) width += (ADVANCES[char.codePointAt(0)! - 32] ?? 1000) / 1000;
  return width;
}

let stylesheet: Promise<void> | undefined;

/** The page normally links the stylesheet itself; without it no font can be loaded. */
function fontStylesheet(): Promise<void> {
  stylesheet ??= new Promise((resolve) => {
    let link = [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].find(({ href }) =>
      href.startsWith("https://fonts.googleapis.com/"),
    );
    if (link?.sheet) return resolve();
    if (!link) {
      link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = FONTS_HREF;
      document.head.append(link);
    }
    link.addEventListener("load", () => resolve(), { once: true });
    link.addEventListener("error", () => resolve(), { once: true });
  });
  return stylesheet;
}

/** The first or the second family of a font by itself. */
const only = (font: Font, choice: 0 | 1): Font => ({ ...font, family: font.family.split(", ")[choice] ?? font.family });

/** Whether the first family of a font lacks a character, as far as it has been asked. */
const lacks = new Map<string, boolean>();

/**
 * The characters of a text that the first family of a font cannot draw. They are found by measuring, once the
 * family is loaded: stylesheets also announce characters that are not in the files.
 */
function lacking(font: Font, text: string): string {
  const first = only(font, 0).family;
  const chars = [...new Set(text.replace(/\s/gu, ""))];
  const unknown = chars.filter((char) => !lacks.has(first + char));
  const ctx = unknown.length > 0 ? document.createElement("canvas").getContext("2d") : null;
  if (ctx) {
    const glyphs = (family: string) => {
      ctx.font = cssFont({ ...font, family }, 100);
      return unknown.map((char) => {
        const box = ctx.measureText(char);
        return [box.width, box.actualBoundingBoxLeft, box.actualBoundingBoxRight, box.actualBoundingBoxAscent, box.actualBoundingBoxDescent].join();
      });
    };
    const [own, substitutes] = [glyphs(`${first}, sans-serif`), glyphs("sans-serif")];
    unknown.forEach((char, i) => lacks.set(first + char, own[i] === substitutes[i]));
  }
  return chars.filter((char) => lacks.get(first + char)).join("");
}

/** The load of a text is over as soon as one of its files fails; the other characters are still worth waiting for. */
async function loadFamily(font: Font, text: string): Promise<boolean> {
  const css = cssFont(font, 40);
  try {
    return (await document.fonts.load(css, text)).length > 0;
  } catch {
    await Promise.allSettled([...new Set(text)].map((char) => document.fonts.load(css, char)));
    return false;
  }
}

/** Loads a text in the first family of its font, and in the second only what that one lacks. */
async function load(font: Font, text: string): Promise<boolean> {
  const known = await loadFamily(only(font, 0), text);
  const rest = lacking(font, text);
  return (rest === "" || (await loadFamily(only(font, 1), rest))) && known;
}

/**
 * Loads the glyphs of the texts, and only those, because a canvas does not wait for fonts by itself.
 * What visitors type stays on their device: the browser picks font files by ranges of characters.
 * Never rejects: false means that something did not arrive in time and is drawn in a substitute.
 */
export async function ensureFonts(texts: ReadonlyMap<Font, string>, timeout = 8000): Promise<boolean> {
  const loading = fontStylesheet()
    .then(() => Promise.all([...texts].map(([font, text]) => load(font, text))))
    .then(
      (known) => known.every(Boolean),
      () => false,
    );
  const late = new Promise<boolean>((resolve) => setTimeout(resolve, timeout, false));
  return Promise.race([loading, late]);
}
