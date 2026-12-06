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
  /** 伏藏（六爻伏神，如「妻财子水」）；预留字段，当前版本不渲染。 */
  readonly fucang?: string;
  /** 纳甲/干支（如「甲子水」）；与六亲分离存储，视图层合并显示。 */
  readonly nayin?: string;
}

export interface GuaMeta {
  readonly shi?: number;
  readonly ying?: number;
}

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

/** Return cleaned meta, or null when 世/应 are outside the line range. */
export function normalizeMeta(raw: object, lineCount: number): GuaMeta | null {
  const record = raw as Record<string, unknown>;
  const shi = record.shi === undefined ? undefined : Number(record.shi);
  const ying = record.ying === undefined ? undefined : Number(record.ying);
  if (shi !== undefined && (!Number.isInteger(shi) || shi < 0 || shi >= lineCount)) return null;
  if (ying !== undefined && (!Number.isInteger(ying) || ying < 0 || ying >= lineCount)) return null;
  return {
    ...(shi !== undefined ? { shi } : {}),
    ...(ying !== undefined ? { ying } : {}),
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
