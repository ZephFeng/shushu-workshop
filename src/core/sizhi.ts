import { Solar } from "lunar-typescript";
import { normalizeSiZhi, type GuaSiZhi } from "./attrs";

export interface SiZhiInput {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly hour: number;
  readonly minute: number;
}

const MONTH_NAMES = ["正", "二", "三", "四", "五", "六", "七", "八", "九", "十", "冬", "腊"] as const;

/** 农历月显示：闰月加「闰」；1 / 11 / 12 月用数字月名（如「十一月」）。 */
export function lunarMonthLabel(month: number): string {
  const abs = Math.abs(month);
  if (abs < 1 || abs > 12) return "";
  let label: string;
  if (abs === 1) label = "一月";
  else if (abs === 11) label = "十一月";
  else if (abs === 12) label = "十二月";
  else label = `${MONTH_NAMES[abs - 1]}月`;
  return month < 0 ? `闰${label}` : label;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** 公历显示：2026-12-09 15:49。 */
export function formatGongli(input: SiZhiInput): string {
  return `${input.year}-${pad(input.month)}-${pad(input.day)} ${pad(input.hour)}:${pad(input.minute)}`;
}

function validate(input: SiZhiInput): void {
  const { year, month, day, hour, minute } = input;
  if (
    !Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day) ||
    !Number.isInteger(hour) || !Number.isInteger(minute)
  ) {
    throw new Error("四值时间必须是整数。");
  }
  if (month < 1 || month > 12) throw new Error("月份必须在 1–12 之间。");
  if (day < 1 || day > 31) throw new Error("日期必须在 1–31 之间。");
  if (hour < 0 || hour > 23) throw new Error("小时必须在 0–23 之间。");
  if (minute < 0 || minute > 59) throw new Error("分钟必须在 0–59 之间。");
}

/**
 * 由公历时间排四值：农历（干支年 + 月 + 日 + 时辰）、四柱、旬空（年月日时四组）。
 * 采用晚子时：23:00 起日柱按次日算（`EightChar.setSect(1)`）。
 */
export function computeSiZhi(input: SiZhiInput): GuaSiZhi {
  validate(input);
  const solar = Solar.fromYmdHms(input.year, input.month, input.day, input.hour, input.minute, 0);
  const lunar = solar.getLunar();
  const eightChar = lunar.getEightChar();
  eightChar.setSect(1);

  const nongli = `${lunar.getYearInGanZhi()}年 ${lunarMonthLabel(lunar.getMonth())} ${lunar.getDayInChinese()}日 ${lunar.getTimeZhi()}时`;
  const sizhu = [eightChar.getYear(), eightChar.getMonth(), eightChar.getDay(), eightChar.getTime()].join(" ");
  const xunkong = [
    eightChar.getYearXunKong(),
    eightChar.getMonthXunKong(),
    eightChar.getDayXunKong(),
    eightChar.getTimeXunKong(),
  ].join(" ");

  const result = normalizeSiZhi({
    gongli: formatGongli(input),
    nongli,
    sizhu,
    xunkong,
  });
  if (!result) throw new Error("四值排盘失败。");
  return result;
}
