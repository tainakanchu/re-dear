import type { OwnShow, Show, Tour } from "../../shared/types.ts";

/** Each group folds to its first character, so Traditional and Simplified forms find each other. */
const VARIANTS = [
  "台臺", "灣湾", "廣广", "漢汉", "長长", "慶庆", "約约", "樂乐", "輝辉", "龍龙", "東东", "門门", "蘭兰", "貢贡",
  "國国", "際际", "場场", "聲声", "現现", "節节", "風风", "館馆", "馬马", "紀纪", "維维", "會会", "園园", "運运",
  "動动", "華华", "區区", "蘇苏", "鄭郑", "濟济", "廈厦", "寧宁", "陽阳", "瀋沈", "連连", "關关", "開开",
  "發发", "豐丰", "鰲鳌", "復复", "興兴", "業业", "藝艺", "術术", "熱热", "夢梦", "戀恋", "愛爱", "遠远",
  "語语", "話话", "題题", "臨临", "報报", "書书", "麥麦", "翹翘", "獨独", "滿满", "間间", "廠厂", "後后",
  "澀涩", "濱滨", "鐵铁", "驛驿", "氣气", "澤泽", "櫻樱", "貓猫", "橋桥", "搖摇", "滾滚", "莊庄",
  "圓圆", "體体", "島岛", "劇剧", "倉仓", "舊旧", "廳厅", "樓楼", "匯汇", "達达", "瑪玛",
];

const FOLD = new Map(VARIANTS.flatMap((group) => [...group].slice(1).map((char) => [char, group[0] ?? char])));

export function normalizeSearch(text: string): string {
  const plain = text.normalize("NFKC").toLowerCase().replace(/['’]/g, "");
  return [...plain].map((char) => FOLD.get(char) ?? char).join("");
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
  for (const [pattern, keys] of DATE_FORMS) {
    const match = pattern.exec(token);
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
}

/**
 * Every space-separated word of the query has to match, either as text or as a date.
 * The fields are only asked for when there is something to match.
 */
function createMatcher(query: string): (date: string, fields: () => (string | undefined)[]) => boolean {
  const tokens = normalizeSearch(query)
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => ({ token, date: parseDate(token) }));
  if (tokens.length === 0) return () => true;

  return (showDate, fields) => {
    // Newline keeps a word from matching across two fields.
    const haystack = normalizeSearch(fields().join("\n"));
    return tokens.every(({ token, date }) => haystack.includes(token) || (date !== null && dateMatches(date, showDate)));
  };
}

export function createShowMatcher(query: string, sources: SearchSources): (show: Show) => boolean {
  const matches = createMatcher(query);
  return (show) =>
    matches(show.date, () => {
      const tour = sources.tourById.get(show.tour);
      return [
        show.city,
        show.venue,
        show.title,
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
