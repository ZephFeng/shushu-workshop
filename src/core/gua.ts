export type GuaKind = "trigram" | "hexagram";
export type Palace = "乾宫" | "兑宫" | "离宫" | "震宫" | "巽宫" | "坎宫" | "艮宫" | "坤宫";

/** 八卦五行，用于梅花模式按上下卦统染三色。 */
export type Wuxing = "metal" | "wood" | "water" | "fire" | "earth";

type TrigramName = "乾" | "兑" | "离" | "震" | "巽" | "坎" | "艮" | "坤";

export interface Trigram {
  readonly kind: "trigram";
  readonly name: TrigramName;
  readonly shortName: TrigramName;
  readonly symbol: string;
  readonly lines: string;
  readonly palace: null;
  readonly wuxing: Wuxing;
}

export interface Hexagram {
  readonly kind: "hexagram";
  readonly name: string;
  readonly shortName: string;
  readonly symbol: "";
  readonly lines: string;
  readonly palace: Palace;
  readonly upper: Trigram;
  readonly lower: Trigram;
}

export type Gua = Trigram | Hexagram;

type HexagramRow = readonly [
  upper: TrigramName,
  lower: TrigramName,
  name: string,
  shortName: string,
  palace: Palace,
];

const TRIGRAM_ROWS: readonly (readonly [TrigramName, string, string, Wuxing])[] = [
  ["乾", "☰", "111", "metal"],
  ["兑", "☱", "110", "metal"],
  ["离", "☲", "101", "fire"],
  ["震", "☳", "100", "wood"],
  ["巽", "☴", "011", "wood"],
  ["坎", "☵", "010", "water"],
  ["艮", "☶", "001", "earth"],
  ["坤", "☷", "000", "earth"],
];

/**
 * Rows are grouped by upper trigram, then lower trigram. Stored lines are
 * always bottom-up: lower.lines + upper.lines.
 */
const HEXAGRAM_ROWS: readonly HexagramRow[] = [
  ["乾", "乾", "乾为天", "乾", "乾宫"],
  ["乾", "兑", "天泽履", "履", "艮宫"],
  ["乾", "离", "天火同人", "同人", "离宫"],
  ["乾", "震", "天雷无妄", "无妄", "巽宫"],
  ["乾", "巽", "天风姤", "姤", "乾宫"],
  ["乾", "坎", "天水讼", "讼", "离宫"],
  ["乾", "艮", "天山遁", "遁", "乾宫"],
  ["乾", "坤", "天地否", "否", "乾宫"],

  ["兑", "乾", "泽天夬", "夬", "坤宫"],
  ["兑", "兑", "兑为泽", "兑", "兑宫"],
  ["兑", "离", "泽火革", "革", "坎宫"],
  ["兑", "震", "泽雷随", "随", "震宫"],
  ["兑", "巽", "泽风大过", "大过", "震宫"],
  ["兑", "坎", "泽水困", "困", "兑宫"],
  ["兑", "艮", "泽山咸", "咸", "兑宫"],
  ["兑", "坤", "泽地萃", "萃", "兑宫"],

  ["离", "乾", "火天大有", "大有", "乾宫"],
  ["离", "兑", "火泽睽", "睽", "艮宫"],
  ["离", "离", "离为火", "离", "离宫"],
  ["离", "震", "火雷噬嗑", "噬嗑", "巽宫"],
  ["离", "巽", "火风鼎", "鼎", "离宫"],
  ["离", "坎", "火水未济", "未济", "离宫"],
  ["离", "艮", "火山旅", "旅", "离宫"],
  ["离", "坤", "火地晋", "晋", "乾宫"],

  ["震", "乾", "雷天大壮", "大壮", "坤宫"],
  ["震", "兑", "雷泽归妹", "归妹", "兑宫"],
  ["震", "离", "雷火丰", "丰", "坎宫"],
  ["震", "震", "震为雷", "震", "震宫"],
  ["震", "巽", "雷风恒", "恒", "震宫"],
  ["震", "坎", "雷水解", "解", "震宫"],
  ["震", "艮", "雷山小过", "小过", "兑宫"],
  ["震", "坤", "雷地豫", "豫", "震宫"],

  ["巽", "乾", "风天小畜", "小畜", "巽宫"],
  ["巽", "兑", "风泽中孚", "中孚", "艮宫"],
  ["巽", "离", "风火家人", "家人", "巽宫"],
  ["巽", "震", "风雷益", "益", "巽宫"],
  ["巽", "巽", "巽为风", "巽", "巽宫"],
  ["巽", "坎", "风水涣", "涣", "离宫"],
  ["巽", "艮", "风山渐", "渐", "艮宫"],
  ["巽", "坤", "风地观", "观", "乾宫"],

  ["坎", "乾", "水天需", "需", "坤宫"],
  ["坎", "兑", "水泽节", "节", "坎宫"],
  ["坎", "离", "水火既济", "既济", "坎宫"],
  ["坎", "震", "水雷屯", "屯", "坎宫"],
  ["坎", "巽", "水风井", "井", "震宫"],
  ["坎", "坎", "坎为水", "坎", "坎宫"],
  ["坎", "艮", "水山蹇", "蹇", "兑宫"],
  ["坎", "坤", "水地比", "比", "坤宫"],

  ["艮", "乾", "山天大畜", "大畜", "艮宫"],
  ["艮", "兑", "山泽损", "损", "艮宫"],
  ["艮", "离", "山火贲", "贲", "艮宫"],
  ["艮", "震", "山雷颐", "颐", "巽宫"],
  ["艮", "巽", "山风蛊", "蛊", "巽宫"],
  ["艮", "坎", "山水蒙", "蒙", "离宫"],
  ["艮", "艮", "艮为山", "艮", "艮宫"],
  ["艮", "坤", "山地剥", "剥", "乾宫"],

  ["坤", "乾", "地天泰", "泰", "坤宫"],
  ["坤", "兑", "地泽临", "临", "坤宫"],
  ["坤", "离", "地火明夷", "明夷", "坎宫"],
  ["坤", "震", "地雷复", "复", "坤宫"],
  ["坤", "巽", "地风升", "升", "震宫"],
  ["坤", "坎", "地水师", "师", "坎宫"],
  ["坤", "艮", "地山谦", "谦", "兑宫"],
  ["坤", "坤", "坤为地", "坤", "坤宫"],
];

const TRIGRAM_BY_NAME = new Map<TrigramName, Trigram>();
const TRIGRAM_BY_LINES = new Map<string, Trigram>();

for (const [name, symbol, lines, wuxing] of TRIGRAM_ROWS) {
  const trigram: Trigram = { kind: "trigram", name, shortName: name, symbol, lines, palace: null, wuxing };
  TRIGRAM_BY_NAME.set(name, trigram);
  TRIGRAM_BY_LINES.set(lines, trigram);
}

const HEXAGRAM_BY_LINES = new Map<string, Hexagram>();

for (const [upperName, lowerName, name, shortName, palace] of HEXAGRAM_ROWS) {
  const upper = TRIGRAM_BY_NAME.get(upperName);
  const lower = TRIGRAM_BY_NAME.get(lowerName);
  if (!upper || !lower) throw new Error(`无效的上下卦：${upperName}/${lowerName}`);
  const lines = `${lower.lines}${upper.lines}`;
  if (HEXAGRAM_BY_LINES.has(lines)) throw new Error(`重复的六十四卦位模式：${lines}`);
  HEXAGRAM_BY_LINES.set(lines, {
    kind: "hexagram",
    name,
    shortName,
    symbol: "",
    lines,
    palace,
    upper,
    lower,
  });
}

export const TRIGRAMS: readonly Trigram[] = Object.freeze([...TRIGRAM_BY_LINES.values()]);
export const HEXAGRAMS: readonly Hexagram[] = Object.freeze([...HEXAGRAM_BY_LINES.values()]);

const ALL_GUA: readonly Gua[] = Object.freeze([...TRIGRAMS, ...HEXAGRAMS]);
const ALIASES = new Map<string, string[]>();
const LOOKUP = new Map<string, Gua[]>();

function guaKey(gua: Gua): string {
  return `${gua.kind}:${gua.lines}`;
}

function aliasesFor(gua: Gua): string[] {
  return gua.kind === "trigram"
    ? [gua.name, `${gua.name}卦`]
    : [gua.name, gua.shortName, `${gua.name}卦`, `${gua.shortName}卦`];
}

function normalizeName(value: string): string {
  return value.trim().replace(/\s+/g, "");
}

for (const gua of ALL_GUA) {
  const aliases = [...new Set(aliasesFor(gua).map(normalizeName))];
  ALIASES.set(guaKey(gua), aliases);
  for (const alias of aliases) {
    const matches = LOOKUP.get(alias) ?? [];
    matches.push(gua);
    LOOKUP.set(alias, matches);
  }
}

export function isValidGuaLines(lines: string): boolean {
  return /^[01]{3}$/.test(lines) || /^[01]{6}$/.test(lines);
}

export function guaFromLines(lines: string): Gua | null {
  if (lines.length === 3) return TRIGRAM_BY_LINES.get(lines) ?? null;
  if (lines.length === 6) return HEXAGRAM_BY_LINES.get(lines) ?? null;
  return null;
}

/** 八宫第七卦为游魂卦。 */
const YOU_HUN_NAMES: ReadonlySet<string> = new Set([
  "火地晋",
  "雷山小过",
  "天水讼",
  "泽风大过",
  "山雷颐",
  "地火明夷",
  "风泽中孚",
  "水天需",
]);

/** 卦性：游魂（每宫第七卦）或归魂（下卦为本宫主卦）；八纯主卦与普通卦为 null。 */
export function guaXing(gua: Hexagram): "游魂" | "归魂" | null {
  if (YOU_HUN_NAMES.has(gua.name)) return "游魂";
  const palace = gua.palace.slice(0, -1);
  if (gua.upper.name === palace && gua.lower.name === palace) return null;
  if (gua.lower.name === palace) return "归魂";
  return null;
}

/** Toggle a zero-based line index: 0 is 初爻, the last index is 上爻. */
export function toggleGuaLine(lines: string, index: number): string {
  if (!isValidGuaLines(lines)) throw new Error("爻数据必须是三位或六位阴阳数据。");
  if (!Number.isInteger(index) || index < 0 || index >= lines.length) {
    throw new RangeError(`爻位越界：${index}`);
  }
  const next = lines[index] === "1" ? "0" : "1";
  return `${lines.slice(0, index)}${next}${lines.slice(index + 1)}`;
}

/** 变卦：将指定动爻的阴阳互变。moving 为零基、自下而上的爻位索引。 */
export function bianguaLines(lines: string, moving: readonly number[]): string {
  if (!isValidGuaLines(lines)) throw new Error("爻数据必须是三位或六位阴阳数据。");
  let next = lines;
  for (const index of moving) next = toggleGuaLine(next, index);
  return next;
}

/** 互卦：取二三四爻为下互、三四五爻为上互，仅六十四卦可用。 */
export function huguaLines(lines: string): string {
  if (!/^[01]{6}$/.test(lines)) throw new Error("互卦需要六十四卦（六位爻数据）。");
  return lines.slice(1, 4) + lines.slice(2, 5);
}

export function lineName(index: number, length: number): string {
  if (!Number.isInteger(index) || !Number.isInteger(length) || index < 0 || index >= length) {
    throw new RangeError("无效的爻位。");
  }
  if (index === 0) return "初爻";
  if (index === length - 1) return "上爻";
  switch (index) {
    case 1: return "二爻";
    case 2: return "三爻";
    case 3: return "四爻";
    case 4: return "五爻";
    default: throw new RangeError("无效的爻位。");
  }
}

export function kindName(kind: GuaKind): string {
  return kind === "trigram" ? "三爻卦" : "六十四卦";
}

/** Exact full-name/short-name lookup. Ambiguous names intentionally return both gua. */
export function searchGua(query: string): Gua[] {
  return [...(LOOKUP.get(normalizeName(query)) ?? [])];
}

/** Exact matches first, then partial full-name/short-name suggestions. */
export function suggestGua(query: string, limit = 12): Gua[] {
  const normalized = normalizeName(query);
  if (!normalized || limit <= 0) return [];
  const exact = searchGua(normalized);
  const result = [...exact];
  const seen = new Set(result.map(guaKey));
  for (const gua of ALL_GUA) {
    if (seen.has(guaKey(gua))) continue;
    const matches = (ALIASES.get(guaKey(gua)) ?? []).some((alias) => alias.includes(normalized));
    if (!matches) continue;
    result.push(gua);
    seen.add(guaKey(gua));
    if (result.length >= limit) break;
  }
  return result.slice(0, limit);
}
