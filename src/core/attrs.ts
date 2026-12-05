export const LIU_QIN = ["父母", "兄弟", "子孙", "妻财", "官鬼"] as const;
export const LIU_SHEN = ["青龙", "白虎", "朱雀", "玄武", "勾陈", "螣蛇"] as const;
export const DI_ZHI = [
  "子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥",
] as const;

export interface GuaLineAttr {
  readonly liuqin?: string;
  readonly liushen?: string;
  readonly dizhi?: string;
  readonly dong?: boolean;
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
  if (liuqin !== undefined && !(LIU_QIN as readonly string[]).includes(liuqin)) return null;
  if (liushen !== undefined && !(LIU_SHEN as readonly string[]).includes(liushen)) return null;
  if (dizhi !== undefined && !(DI_ZHI as readonly string[]).includes(dizhi)) return null;
  const dong = record.dong === undefined ? undefined : record.dong === true;
  return {
    ...(liuqin ? { liuqin } : {}),
    ...(liushen ? { liushen } : {}),
    ...(dizhi ? { dizhi } : {}),
    ...(dong !== undefined ? { dong } : {}),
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
  return Boolean(attr.liuqin || attr.liushen || attr.dizhi || attr.dong !== undefined);
}
