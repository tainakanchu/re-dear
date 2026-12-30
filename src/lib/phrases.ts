/** Where a line of Chinese, Japanese or English may end without tearing apart what belongs together. */

/**
 * The clauses of a line, with the space between two of them, or undefined for none, in every second place.
 * A clause ends after punctuation, before a bracket, and at a space next to a Chinese character unless it is
 * inside brackets or follows a number, as in 6.5 屆. Without lookbehind, which iOS has only had since 16.4.
 */
export function clauses(line: string): (string | undefined)[] {
  const out: (string | undefined)[] = [];
  let start = 0;
  const cut = (end: number, space?: string) => {
    out.push(line.slice(start, end), space);
    start = end + (space?.length ?? 0);
  };
  for (const { 0: mark, index } of line.matchAll(/[，、：！？》（ ]/g)) {
    if (mark === " ") {
      // Right after punctuation the clause has ended already, and the space begins the next one.
      if (/[，、：！？》]$/.test(line.slice(0, index))) continue;
      const before = line.slice(0, index);
      const after = line.slice(index + 1);
      const chinese = /\p{Script=Han}$/u.test(before) || (/^\p{Script=Han}/u.test(after) && !/\d$/.test(before));
      if (chinese && !/^[^（]*）/.test(after)) cut(index, mark);
    } else if (mark === "（") {
      if (index > start) cut(index);
    } else if (index + 1 < line.length && line[index + 1] !== "\n") cut(index + 1);
  }
  out.push(line.slice(start));
  return out;
}

// A line must not begin with these, nor end with those. Japanese adds its small and repeating letters.
const CLOSING = /^[，。、；：！？）」』〉》】…,.;:!?)\]・ー々ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮヵヶ]/u;
const OPENING = /[（「『〈《【(\[]$/u;

/** The smallest pieces a line can be broken between: single Chinese characters, whole Latin words. */
export function pieces(text: string): string[] {
  const out: string[] = [];
  for (const piece of text.match(/[\p{Script=Latin}\p{N}\p{M}'’&@./+:-]+|\s+|./gsu) ?? []) {
    const last = out.at(-1);
    if (last !== undefined && (CLOSING.test(piece) || OPENING.test(last))) out[out.length - 1] = last + piece;
    else out.push(piece);
  }
  return out;
}

/** What an evening is called, with its occasion. A line likes to begin with such a word and never ends inside it. */
const GATHERING =
  /(?:簡單|聖誕|耶誕)?生活節|(?:聖誕|耶誕|跨年|[春夏秋冬]季)?(?:音樂(?:節|祭|季|會|大賞|晚會|派對)|演唱會|晚會|派對)|慶典(?:嘉年華)?|嘉年華|唱談祭|廟會|發表會|(?:期末)?成發/gu;

const GATHERING_LAST = new RegExp(`(?:${GATHERING.source})$`, "u");

/** A name in two, when it ends with what the evening is: 北韻獎草地, 音樂會. */
export function occasionApart(name: string): string[] {
  const at = name.search(GATHERING_LAST);
  return at > 0 ? [name.slice(0, at), name.slice(at)] : [name];
}

/** Latin letters right before a Chinese character: a line can end after a word, 八德3C哈樂DAY, but not after one letter, T恤. */
const LATIN = /[\p{Script=Latin}\p{N}]*\p{Script=Latin}(?=\p{Script=Han})/gu;

/** Single characters that belong to the word before them. */
const TRAILING = /^[節祭季會展賞屆們者的の吧嗎呢了著過裡]$/u;

/** How much a reader minds a break, as a factor on the length of the line that it makes. */
const LOSS = { clause: 1, phrase: 1.05, space: 1.15, word: 1.35, character: 2.2 } as const;

/** Where words end that the browser knows; one it does not know falls apart into single characters. */
function* wordEnds(text: string): Generator<number> {
  // Missing in some older browsers.
  if (!("Segmenter" in Intl)) return;
  let before = "";
  for (const { segment, index } of new Intl.Segmenter("zh-Hant", { granularity: "word" }).segment(text)) {
    // A character left over belongs to its neighbour: 綠|生活, 音樂|節.
    if ([...segment].length > 1 && ([...before].length > 1 || TRAILING.test(before))) yield index;
    before = segment;
  }
}

/** Every place where a line may end, with what it costs. */
function breaks(text: string): Map<number, number> {
  const costs = new Map<number, number>();
  let end = 0;
  for (const piece of pieces(text)) {
    costs.set(end, /^\s/.test(piece) ? LOSS.space : LOSS.character);
    end += piece.length;
  }
  const improve = (index: number, cost: number) => {
    const present = costs.get(index);
    if (present !== undefined && present > cost) costs.set(index, cost);
  };
  for (const index of wordEnds(text)) improve(index, LOSS.word);
  for (const { index, 0: word } of text.matchAll(LATIN)) {
    if (word.length > 1) improve(index + word.length, LOSS.word);
    else costs.delete(index + 1);
  }
  for (const { index } of text.matchAll(/[的の]/g)) improve(index + 1, LOSS.phrase);
  for (const { index } of text.matchAll(/[跟與]/gu)) improve(index, LOSS.phrase);
  for (const { index, 0: word } of text.matchAll(GATHERING)) {
    improve(index, LOSS.phrase);
    for (let inside = 1; inside < word.length; inside++) costs.delete(index + inside);
  }
  let at = 0;
  for (const part of clauses(text)) {
    improve(at, LOSS.clause);
    at += part?.length ?? 0;
  }
  return costs;
}

/**
 * Divides a text into two lines where a reader would pause, and as evenly as that allows. A text that
 * cannot be divided stays in one.
 */
export function twoLines(text: string, widthOf: (line: string) => number): string[] {
  const divided = [...breaks(text)].flatMap(([index, cost]) => {
    const lines = [text.slice(0, index).trim(), text.slice(index).trim()];
    return lines.includes("") ? [] : [{ lines, loss: Math.max(...lines.map(widthOf)) * cost }];
  });
  if (divided.length === 0) return [text];
  return divided.reduce((best, next) => (next.loss < best.loss ? next : best)).lines;
}
