import {
  DI_ZHI,
  DIZHI_WUXING,
  LIU_QIN,
  LIU_SHEN,
  normalizeLineAttr,
  type GuaLineAttr,
  type GuaMeta,
  type GuaSiZhi,
} from "./attrs";
import type { GuaBlock } from "./block";
import { guaFromLines, TRIGRAMS, type Palace, type Wuxing } from "./gua";
import { isDerivedLabel, type GuaGroup } from "./layout";

/**
 * 六爻自动装卦：纳甲、六亲、世应、六神、伏神。
 * 纯数据表与算法，不依赖任何运行时环境；爻位一律零基、自下而上（index 0 = 初爻）。
 */

const TIAN_GAN: readonly string[] = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];

interface NayiaRow {
  /** 内卦（下卦）三爻地支，自初爻向上。 */
  readonly inner: readonly [string, string, string];
  /** 外卦（上卦）三爻地支，自四爻向上。 */
  readonly outer: readonly [string, string, string];
  readonly innerGan: string;
  readonly outerGan: string;
}

/** 纳甲表：乾内甲子寅辰、外壬午申戌；坤内乙未巳卯、外癸丑亥酉；余卦各配一干。 */
const NAYIA_TABLE: Readonly<Record<string, NayiaRow>> = {
  乾: { inner: ["子", "寅", "辰"], outer: ["午", "申", "戌"], innerGan: "甲", outerGan: "壬" },
  坤: { inner: ["未", "巳", "卯"], outer: ["丑", "亥", "酉"], innerGan: "乙", outerGan: "癸" },
  震: { inner: ["子", "寅", "辰"], outer: ["午", "申", "戌"], innerGan: "庚", outerGan: "庚" },
  巽: { inner: ["丑", "亥", "酉"], outer: ["未", "巳", "卯"], innerGan: "辛", outerGan: "辛" },
  坎: { inner: ["寅", "辰", "午"], outer: ["申", "戌", "子"], innerGan: "戊", outerGan: "戊" },
  离: { inner: ["卯", "丑", "亥"], outer: ["酉", "未", "巳"], innerGan: "己", outerGan: "己" },
  艮: { inner: ["辰", "午", "申"], outer: ["戌", "子", "寅"], innerGan: "丙", outerGan: "丙" },
  兑: { inner: ["巳", "卯", "丑"], outer: ["亥", "酉", "未"], innerGan: "丁", outerGan: "丁" },
};

const WUXING_CN: Readonly<Record<Wuxing, string>> = {
  metal: "金",
  wood: "木",
  water: "水",
  fire: "火",
  earth: "土",
};

/** 五行相生：木→火→土→金→水→木。 */
const SHENG: Readonly<Record<string, string>> = { 木: "火", 火: "土", 土: "金", 金: "水", 水: "木" };
/** 五行相克：木→土→水→火→金→木。 */
const KE: Readonly<Record<string, string>> = { 木: "土", 土: "水", 水: "火", 火: "金", 金: "木" };

/** 六神起例：甲乙起青龙、丙丁起朱雀、戊起勾陈、己起螣蛇、庚辛起白虎、壬癸起玄武。 */
const LIU_SHEN_START: Readonly<Record<string, number>> = {
  甲: 0, 乙: 0, 丙: 1, 丁: 1, 戊: 2, 己: 3, 庚: 4, 辛: 4, 壬: 5, 癸: 5,
};

/**
 * 从四柱自由文本解析日干：按空白（含全角空格）分词取第三柱首字，
 * 首字须为十天干；双字柱第二字须为地支。不足三柱或校验失败返回 undefined。
 */
export function parseDayGan(sizhu: string | undefined): string | undefined {
  if (!sizhu) return undefined;
  const tokens = sizhu.trim().split(/\s+/).filter((token) => token !== "");
  const day = tokens[2];
  if (!day) return undefined;
  const gan = day.charAt(0);
  if (!TIAN_GAN.includes(gan)) return undefined;
  if (day.length >= 2 && !(DI_ZHI as readonly string[]).includes(day.charAt(1))) return undefined;
  return gan;
}

export interface NayinLine {
  readonly gan: string;
  readonly zhi: string;
  /** 地支五行（中文）。 */
  readonly wuxing: string;
  /** 完整纳甲文本，如「甲子水」。 */
  readonly nayin: string;
}

/** 纳甲：下卦用内卦表、上卦用外卦表，返回六项（index 0 = 初爻）。 */
export function nayinForLines(lines: string): readonly NayinLine[] {
  const gua = guaFromLines(lines);
  if (!gua || gua.kind !== "hexagram") throw new Error("装卦需要六十四卦（六位爻数据）。");
  const lower = NAYIA_TABLE[gua.lower.name];
  const upper = NAYIA_TABLE[gua.upper.name];
  if (!lower || !upper) throw new Error(`纳甲表缺少经卦：${gua.lower.name}/${gua.upper.name}`);
  const result: NayinLine[] = [];
  const append = (zhi: string, gan: string): void => {
    const wuxing = DIZHI_WUXING[zhi] ?? "";
    result.push({ gan, zhi, wuxing, nayin: `${gan}${zhi}${wuxing}` });
  };
  for (const zhi of lower.inner) append(zhi, lower.innerGan);
  for (const zhi of upper.outer) append(zhi, upper.outerGan);
  return result;
}

/** 六亲：以宫五行为我——同我兄弟、生我父母、我生子孙、我克妻财、克我官鬼。 */
export function liuqinFor(palaceWuxing: string, lineWuxing: string): string {
  if (lineWuxing === palaceWuxing) return "兄弟";
  if (SHENG[lineWuxing] === palaceWuxing) return "父母";
  if (SHENG[palaceWuxing] === lineWuxing) return "子孙";
  if (KE[palaceWuxing] === lineWuxing) return "妻财";
  if (KE[lineWuxing] === palaceWuxing) return "官鬼";
  throw new Error(`无法判定六亲：${palaceWuxing}/${lineWuxing}`);
}

function palaceTrigram(palace: Palace) {
  const name = palace.slice(0, -1);
  const trigram = TRIGRAMS.find((item) => item.name === name);
  if (!trigram) throw new Error(`无效的卦宫：${palace}`);
  return trigram;
}

function palaceWuxingCn(palace: Palace): string {
  return WUXING_CN[palaceTrigram(palace).wuxing];
}

/**
 * 世应：与本宫纯卦的差异位集合判定——
 * 无差异为本宫（世五爻）；自初爻连续 k 位差异为 k 世（世第 k 爻）；
 * 差异 {初,二,三,五} 为游魂（世四爻）；仅五爻差异为归魂（世三爻）。应爻与世爻隔两位。
 */
export function shiYingFor(lines: string): { shi: number; ying: number } | null {
  const gua = guaFromLines(lines);
  if (!gua || gua.kind !== "hexagram") return null;
  const pureLines = palaceTrigram(gua.palace).lines.repeat(2);
  const diff: number[] = [];
  for (let index = 0; index < 6; index += 1) {
    if (lines.charAt(index) !== pureLines.charAt(index)) diff.push(index);
  }
  let shi: number;
  if (diff.length === 0) shi = 5;
  else if (diff.length <= 5 && diff.every((value, index) => value === index)) shi = diff.length - 1;
  else if (diff.join(",") === "0,1,2,4") shi = 3;
  else if (diff.join(",") === "4") shi = 2;
  else return null;
  return { shi, ying: (shi + 3) % 6 };
}

/** 六神：自初爻向上按 LIU_SHEN 顺序循环布六爻。 */
export function liuShenFor(dayGan: string): readonly string[] {
  const start = LIU_SHEN_START[dayGan];
  if (start === undefined) throw new Error(`无效的日干：${dayGan}`);
  return Array.from({ length: 6 }, (_, index) => {
    const value = LIU_SHEN[(start + index) % LIU_SHEN.length];
    if (!value) throw new Error("六神表越界。");
    return value;
  });
}

/**
 * 伏神：当前卦缺失的六亲，到本宫纯卦（纳甲后同宫论六亲）中取该六亲最低爻位，
 * 在当前卦同爻位记「六亲+地支+五行」（如「妻财寅木」）。每爻至多一个伏神。
 */
export function fushenForLines(lines: string, palace: Palace): readonly (string | undefined)[] {
  const gua = guaFromLines(lines);
  if (!gua || gua.kind !== "hexagram") throw new Error("装卦需要六十四卦（六位爻数据）。");
  const palaceCn = palaceWuxingCn(palace);
  const current = nayinForLines(lines).map((item) => liuqinFor(palaceCn, item.wuxing));
  const present = new Set(current);
  const missing = LIU_QIN.filter((qin) => !present.has(qin));
  const result: (string | undefined)[] = Array.from({ length: 6 }, () => undefined);
  if (missing.length === 0) return result;
  const pureLines = palaceTrigram(palace).lines.repeat(2);
  const pureNayin = nayinForLines(pureLines);
  const pureQin = pureNayin.map((item) => liuqinFor(palaceCn, item.wuxing));
  for (const qin of missing) {
    const position = pureQin.indexOf(qin);
    const source = position >= 0 ? pureNayin[position] : undefined;
    if (position >= 0 && source) {
      result[position] = `${qin}${source.zhi}${source.wuxing}`;
    }
  }
  return result;
}

export interface ZhuangGuaContext {
  /** 论六亲的卦宫：本卦用自身宫；派生卡用组内本卦的宫。 */
  readonly palace: Palace;
  /** 日干（来自四柱），缺失时不排六神。 */
  readonly dayGan?: string;
  /** 是否派生卡（互卦/变卦）：纳甲按自身、六亲按本卦宫，不排世应/六神/伏神。 */
  readonly derived: boolean;
}

/**
 * 解析装卦上下文：派生卡取组内第一张非派生六位卡的卦宫，找不到本卦时回退自身宫；
 * 本卦卡用自身宫并解析日干。
 */
export function resolveZhuangGuaContext(
  group: GuaGroup,
  index: number,
  sizhi?: GuaSiZhi,
): ZhuangGuaContext {
  const target = group[index];
  if (!target) throw new RangeError("无效的卦象序号。");
  const gua = guaFromLines(target.lines);
  if (!gua || gua.kind !== "hexagram") throw new Error("装卦需要六十四卦（六位爻数据）。");
  const derived = isDerivedLabel(target.label);
  let palace = gua.palace;
  if (derived) {
    const base = group.find((block) => !isDerivedLabel(block.label) && block.lines.length === 6);
    const baseGua = base ? guaFromLines(base.lines) : null;
    if (baseGua && baseGua.kind === "hexagram") palace = baseGua.palace;
  }
  const dayGan = derived ? undefined : parseDayGan(sizhi?.sizhu);
  return { palace, ...(dayGan ? { dayGan } : {}), derived };
}

export interface ZhuangGuaResult {
  readonly block: GuaBlock;
  /** 非派生卡且无日干时为 true：六神已跳过（旧值保留），供界面提示。 */
  readonly liuShenSkipped: boolean;
}

/**
 * 装卦：覆盖纳甲/六亲/世应/伏神（有日干时含六神），保留 lines/mode/label/notes 与每爻动爻。
 * 无日干时六神保留旧值；派生卡清除六神/伏神/世应。返回新 GuaBlock，不改原对象。
 */
export function assembleLiuyao(block: GuaBlock, context: ZhuangGuaContext): ZhuangGuaResult {
  if (block.mode !== "liuyao") throw new Error("请先切换为六爻模式。");
  if (block.lines.length !== 6) throw new Error("装卦需要六十四卦（六位爻数据）。");
  const nayin = nayinForLines(block.lines);
  const palaceCn = palaceWuxingCn(context.palace);
  const liushen = context.dayGan ? liuShenFor(context.dayGan) : undefined;
  const fushen = context.derived ? undefined : fushenForLines(block.lines, context.palace);
  const shiYing = context.derived ? null : shiYingFor(block.lines);

  const lineAttrs = nayin.map((item, index): GuaLineAttr => {
    const prev = block.lineAttrs?.[index];
    const liushenValue = context.derived ? undefined : (liushen ? liushen[index] : prev?.liushen);
    const fucangValue = context.derived ? undefined : fushen?.[index];
    const attr: GuaLineAttr = {
      liuqin: liuqinFor(palaceCn, item.wuxing),
      dizhi: item.zhi,
      nayin: item.nayin,
      ...(prev?.dong !== undefined ? { dong: prev.dong } : {}),
      ...(liushenValue ? { liushen: liushenValue } : {}),
      ...(fucangValue ? { fucang: fucangValue } : {}),
    };
    // 兜底校验：生成值必须全部落在词表内，保证 fail-closed 写回重解析通过。
    const normalized = normalizeLineAttr(attr);
    if (!normalized) throw new Error("装卦结果不在词表内。");
    return normalized;
  });

  const meta: GuaMeta | undefined = shiYing
    ? { shi: [shiYing.shi], ying: [shiYing.ying] }
    : undefined;
  const next: Record<string, unknown> = { ...block, lineAttrs };
  if (meta) next.meta = meta;
  else delete next.meta;
  return {
    block: next as unknown as GuaBlock,
    liuShenSkipped: !context.derived && liushen === undefined,
  };
}
