import type { OwnShow, Region, Show, Tour } from "../../shared/types.ts";
import { text } from "../text.ts";

const { areas } = text.picker;

/** Area of a show outside Taiwan; the order settles ties between the chips. */
export const ABROAD_AREAS: Record<Exclude<Region, "TW">, string> = {
  JP: areas.JP,
  HK: areas.HK,
  CN: areas.CN,
  TH: areas.SEA,
  MY: areas.SEA,
  SG: areas.SEA,
  KR: areas.KR,
  MO: areas.MO,
  ONLINE: areas.ONLINE,
  OTHER: areas.OTHER,
};

/** Each group folds to its first character, so Traditional and Simplified forms find each other. */
const VARIANTS = [
  "台臺", "灣湾", "廣广", "漢汉", "長长", "慶庆", "約约", "樂乐", "輝辉", "龍龙", "東东", "門门", "蘭兰", "貢贡",
  "國国", "際际", "場场", "聲声", "現现", "節节", "風风", "館馆", "馬马", "紀纪", "維维", "會会", "園园", "運运",
  "動动", "華华", "區区", "蘇苏", "鄭郑", "濟济", "廈厦", "寧宁", "陽阳", "瀋沈", "連连", "關关", "開开",
  "發发", "豐丰", "鰲鳌", "復复", "興兴", "業业", "藝艺", "術术", "熱热", "夢梦", "戀恋", "愛爱", "遠远",
  "語语", "話话", "題题", "臨临", "報报", "書书", "麥麦", "翹翘", "獨独", "滿满", "間间", "廠厂", "後后",
  "澀涩", "濱滨", "鐵铁", "驛驿", "氣气", "澤泽", "櫻樱", "貓猫", "橋桥", "搖摇", "滾滚", "莊庄",
  "圓圆", "體体", "島岛", "劇剧", "倉仓", "舊旧", "廳厅", "樓楼", "匯汇", "達达", "瑪玛", "學学", "輔辅",
];

const FOLD = new Map(VARIANTS.flatMap((group) => [...group].slice(1).map((char) => [char, group[0] ?? char])));

export function normalizeSearch(text: string): string {
  const plain = text.normalize("NFKC").toLowerCase().replace(/['’]/g, "");
  const folded = [...plain].map((char) => FOLD.get(char) ?? char).join("");
  // Schools are listed without it.
  return folded.replace(/(?:國立|私立)(?=.)/g, "");
}

interface DateQuery {
  year?: number;
  month?: number;
  day?: number;
}

const DATE_FORMS: [RegExp, (keyof DateQuery)[]][] = [
  [/^(20\d\d)年?$/, ["year"]],
  [/^(20\d\d)[./-](\d{1,2})$/, ["year", "month"]],
  [/^(20\d\d)年(\d{1,2})月$/, ["year", "month"]],
  [/^(20\d\d)[./-](\d{1,2})[./-](\d{1,2})$/, ["year", "month", "day"]],
  [/^(20\d\d)年(\d{1,2})月(\d{1,2})[日號号]?$/, ["year", "month", "day"]],
  [/^(20\d\d)(\d\d)(\d\d)$/, ["year", "month", "day"]],
  [/^(\d\d)(\d\d)$/, ["month", "day"]],
  [/^(\d{1,2})[./-](\d{1,2})$/, ["month", "day"]],
  [/^(\d{1,2})月$/, ["month"]],
  [/^(\d{1,2})月(\d{1,2})[日號号]?$/, ["month", "day"]],
];

function parseDate(token: string): DateQuery | null {
  // On the way to 2019.05 the list goes on showing what it has for 2019.
  const typed = token.replace(/[./-]0?$/, "");
  for (const [pattern, keys] of DATE_FORMS) {
    const match = pattern.exec(typed);
    if (!match) continue;
    const query: DateQuery = {};
    keys.forEach((key, i) => {
      query[key] = Number(match[i + 1]);
    });
    return query;
  }
  return null;
}

function dateMatches(query: DateQuery, date: string): boolean {
  const [year, month, day] = date.split("-").map(Number);
  return (
    (query.year === undefined || query.year === year) &&
    (query.month === undefined || query.month === month) &&
    (query.day === undefined || query.day === day)
  );
}

export interface SearchSources {
  tourById: ReadonlyMap<string, Tour>;
  /** What people call a school, by its official name. */
  schools: ReadonlyMap<string, string>;
}

/** Numbers and Latin words are not cut apart: 2031 is not 20 and 31. */
const WHOLE = /^(?:\d\d|[a-z][a-z])$/;

/**
 * Chinese is typed without spaces, so a word also fits when it can be cut into pieces of two characters
 * or more that each fit: 2023高雄, 台中浮現祭.
 */
function fitsInPieces(word: string, fits: (piece: string) => boolean): boolean {
  const chars = [...word];
  // Whether the word from here to its end can be had in pieces; each start is tried once.
  const from: boolean[] = [];
  from[chars.length] = true;
  for (let start = chars.length - 2; start >= 0; start--) {
    for (let end = chars.length; end >= start + 2 && !from[start]; end--) {
      if (!from[end] || WHOLE.test(chars.slice(end - 1, end + 1).join(""))) continue;
      from[start] = fits(chars.slice(start, end).join(""));
    }
  }
  return from[0] === true;
}

/**
 * Every space-separated word of the query has to match, either as text or as a date.
 * The fields are only asked for when there is something to match.
 * `names` are not cut apart: 臺灣大學 is not something with 臺灣 at some 大學.
 */
function createMatcher(
  query: string,
  names: readonly string[] = [],
): (date: string, fields: () => (string | undefined)[]) => boolean {
  const words = names
    .reduce((rest, name) => rest.replaceAll(name, ` ${name} `), normalizeSearch(query))
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return () => true;

  return (showDate, fields) => {
    // Newline keeps a word from matching across two fields; without its spaces, "In Mind" is found as inmind.
    const spaced = normalizeSearch(fields().join("\n"));
    const haystack = `${spaced}\n${spaced.replace(/ /g, "")}`;
    const fits = (piece: string) => {
      const date = parseDate(piece);
      return haystack.includes(piece) || (date !== null && dateMatches(date, showDate));
    };
    return words.every((word) => fits(word) || (!names.includes(word) && fitsInPieces(word, fits)));
  };
}

export function createShowMatcher(query: string, sources: SearchSources): (show: Show) => boolean {
  const matches = createMatcher(query, [...sources.schools.keys()].map(normalizeSearch));
  return (show) =>
    matches(show.date, () => {
      const tour = sources.tourById.get(show.tour);
      return [
        show.city,
        show.region === "TW" ? undefined : ABROAD_AREAS[show.region],
        show.venue,
        sources.schools.get(show.venue),
        show.title,
        // Held outside, it has the school only in its name.
        ...[...sources.schools].filter(([, spoken]) => show.title?.startsWith(spoken)).map(([school]) => school),
        tour?.title,
        tour?.subtitle,
        ...(show.with ?? []),
      ];
    });
}

export function createOwnShowMatcher(query: string): (show: OwnShow) => boolean {
  const matches = createMatcher(query);
  return (show) => matches(show.date, () => [show.title, show.city]);
}
