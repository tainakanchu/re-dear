const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];

/** 2018-03-17 as 2018.3.17. */
export function formatDate(date: string): string {
  return date.split("-").map(Number).join(".");
}

/** 2018-03-17 as 2018年3月17日（六）. */
export function formatDateLong(date: string): string {
  const [year = 0, month = 1, day = 1] = date.split("-").map(Number);
  return `${year}年${month}月${day}日（${WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()]}）`;
}
