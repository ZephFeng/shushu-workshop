export const LIU_QIN = ["父母", "兄弟", "子孙", "妻财", "官鬼"] as const;
export const LIU_SHEN = ["青龙", "朱雀", "勾陈", "螣蛇", "白虎", "玄武"] as const;
export const DI_ZHI = [
  "子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥",
] as const;

export interface GuaLineAttr {
  readonly liuqin?: string;
  readonly liushen?: string;
  readonly dizhi?: string;
  readonly dong?: boolean;
  /** 伏藏（六爻伏神，如「妻财子水」）；仅本卦显示。 */
  readonly fucang?: string;
  /** 纳甲/干支（如「甲子水」）；与六亲分离存储，视图层合并显示。 */
  readonly nayin?: string;
}

export interface GuaMeta {
  /** 世爻位置（可多个，各爻独立）；未设置时为 undefined。 */
  readonly shi?: readonly number[];
  /** 应爻位置（可多个，各爻独立）。 */
  readonly ying?: readonly number[];
}

/** 六爻内联编辑的局部更新：六亲/六神/纳甲。 */
export type LineAttrPatch = Partial<Pick<GuaLineAttr, "liuqin" | "liushen" | "nayin" | "fucang">>;

const text = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() !== "" ? value.trim() : undefined;

/** Return a cleaned attr, or null when a value is outside the allowed词表. */
export function normalizeLineAttr(raw: object): GuaLineAttr | null {
  const record = raw as Record<string, unknown>;
  const liuqin = text(record.liuqin);
  const liushen = text(record.liushen);
  const dizhi = text(record.dizhi);
  const fucang = text(record.fucang);
  const nayin = text(record.nayin);
  if (liuqin !== undefined && !(LIU_QIN as readonly string[]).includes(liuqin)) return null;
  if (liushen !== undefined && !(LIU_SHEN as readonly string[]).includes(liushen)) return null;
  if (dizhi !== undefined && !(DI_ZHI as readonly string[]).includes(dizhi)) return null;
  const dong = record.dong === undefined ? undefined : record.dong === true;
  return {
    ...(liuqin ? { liuqin } : {}),
    ...(liushen ? { liushen } : {}),
    ...(dizhi ? { dizhi } : {}),
    ...(dong !== undefined ? { dong } : {}),
    ...(fucang ? { fucang } : {}),
    ...(nayin ? { nayin } : {}),
  };
}

function parseIndexList(value: unknown, lineCount: number): readonly number[] | null {
  if (value === undefined) return [];
  const parts = Array.isArray(value) ? value : String(value).split(",");
  const result: number[] = [];
  for (const part of parts) {
    const n = Number(String(part).trim());
    if (!Number.isInteger(n) || n < 0 || n >= lineCount) return null;
    if (!result.includes(n)) result.push(n);
  }
  return result.sort((a, b) => a - b);
}

/** Return cleaned meta, or null when 世/应 are outside the line range. 兼容旧的单值写法。 */
export function normalizeMeta(raw: object, lineCount: number): GuaMeta | null {
  const record = raw as Record<string, unknown>;
  const shi = parseIndexList(record.shi, lineCount);
  const ying = parseIndexList(record.ying, lineCount);
  if (shi === null || ying === null) return null;
  return {
    ...(shi.length > 0 ? { shi } : {}),
    ...(ying.length > 0 ? { ying } : {}),
  };
}

export function hasLineAttr(attr: GuaLineAttr): boolean {
  return Boolean(attr.liuqin || attr.liushen || attr.dizhi || attr.fucang || attr.nayin || attr.dong !== undefined);
}

/** 地支五行，用于把纳甲显示成「未土」这类形式。 */
export const DIZHI_WUXING: Readonly<Record<string, string>> = {
  子: "水",
  丑: "土",
  寅: "木",
  卯: "木",
  辰: "土",
  巳: "火",
  午: "火",
  未: "土",
  申: "金",
  酉: "金",
  戌: "土",
  亥: "水",
};

export function dizhiWuxing(dizhi: string): string {
  return DIZHI_WUXING[dizhi] ?? "";
}

/** 六亲与纳甲合并显示：数据层分离、视图层拼接，如「父母 甲子水」。nayin 优先，旧数据回退地支+五行。 */
export function formatLiuqinNayin(attr: GuaLineAttr): string {
  const nayin = attr.nayin ?? (attr.dizhi ? `${attr.dizhi}${dizhiWuxing(attr.dizhi)}` : "");
  return [attr.liuqin, nayin].filter(Boolean).join(" ");
}

/** 六爻行标记：世/应；动爻按阴阳为 O（阳动）/X（阴动），可同时存在。 */
export function lineMarks(
  attr: GuaLineAttr | undefined,
  yang: boolean,
  shi: boolean,
  ying: boolean,
): string {
  const marks: string[] = [];
  if (shi) marks.push("世");
  if (ying) marks.push("应");
  if (attr?.dong === true) marks.push(yang ? "O" : "X");
  return marks.join(" ");
}

/** 四值（起卦时间信息），组级、可选；均为自由文本，可留空。 */
export interface GuaSiZhi {
  /** 公历，如「2026-12-08 22:52」。 */
  readonly gongli?: string;
  /** 农历，如「丙午年十月三十日亥时」。 */
  readonly nongli?: string;
  /** 四柱，如「丙午 庚子 丙辰 己亥」。 */
  readonly sizhu?: string;
  /** 旬空，如「寅卯」。 */
  readonly xunkong?: string;
}

export const SI_ZHI_KEYS = ["gongli", "nongli", "sizhu", "xunkong"] as const;

/** 清洗四值：仅保留非空字符串字段；全部为空时返回 null。 */
export function normalizeSiZhi(raw: object): GuaSiZhi | null {
  const record = raw as Record<string, unknown>;
  const result: Record<string, string> = {};
  for (const key of SI_ZHI_KEYS) {
    const value = record[key];
    if (typeof value === "string" && value.trim() !== "") result[key] = value.trim();
  }
  return Object.keys(result).length > 0 ? (result as GuaSiZhi) : null;
}
