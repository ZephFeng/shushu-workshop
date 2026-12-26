import { createGuaBlock, setGuaMode, type GuaBlock, type GuaMode } from "./block";
import { bianguaLines, huguaLines } from "./gua";

export type GuaGroup = readonly GuaBlock[];

/** Replace one gua without mutating it or any sibling in the same group. */
export function replaceGroupBlock(
  group: GuaGroup,
  index: number,
  nextBlock: GuaBlock,
): GuaGroup {
  if (!Number.isInteger(index) || index < 0 || index >= group.length) {
    throw new RangeError("无效的卦象组序号。");
  }
  return group.map((block, blockIndex) => blockIndex === index ? nextBlock : block);
}

export function insertGroupBlock(
  group: GuaGroup,
  block: GuaBlock,
  index?: number,
): GuaGroup {
  const at = index === undefined ? group.length : index;
  if (!Number.isInteger(at) || at < 0 || at > group.length) {
    throw new RangeError("无效的插入位置。");
  }
  return [...group.slice(0, at), block, ...group.slice(at)];
}

export function removeGroupBlock(group: GuaGroup, index: number): GuaGroup {
  if (!Number.isInteger(index) || index < 0 || index >= group.length) {
    throw new RangeError("无效的卦象序号。");
  }
  if (group.length <= 1) throw new Error("一个卦象组至少保留一个卦。");
  const remaining = group.filter((_, blockIndex) => blockIndex !== index);
  return promoteFirstDerivedBlock(remaining);
}

/** Which trigram is 用 in 梅花 mode: the side containing the moving line. */
export function meihuaYongSide(block: GuaBlock): "upper" | "lower" | null {
  if (block.mode !== "meihua") return null;
  const moving = (block.lineAttrs ?? []).findIndex((attr) => attr.dong === true);
  if (moving < 0) return null;
  return moving < 3 ? "lower" : "upper";
}

const DERIVED_LABELS: ReadonlySet<string> = new Set(["互卦", "变卦"]);

/** 互卦/变卦是派生卡，不应再显示「派生」。 */
export function isDerivedLabel(label: string | undefined): boolean {
  return label !== undefined && DERIVED_LABELS.has(label);
}

/** 首位派生卡提升为新的本卦；其余卡片及标签保持不变，不修改原数组。 */
export function promoteFirstDerivedBlock(group: GuaGroup): GuaGroup {
  const first = group[0];
  if (!first || !isDerivedLabel(first.label)) return group;
  return [{ ...first, label: "本卦" }, ...group.slice(1)];
}

function deriveCard(lines: string, mode: GuaMode, label: string): GuaBlock {
  return { ...setGuaMode(createGuaBlock(lines), mode), label };
}

/**
 * 由本卦派生互卦/变卦，插入到本卦之后。梅花生成互卦（有动爻时再加变卦）；
 * 六爻仅生成变卦（需先标记动爻）。本卦之后紧邻的旧派生卡（互卦/变卦）会被替换，
 * 因此重复派生幂等、不会堆叠。
 */
export function deriveGroupBlock(group: GuaGroup, index: number): GuaGroup {
  const base = group[index];
  if (!base) throw new RangeError("无效的卦象序号。");
  if (base.lines.length !== 6) throw new Error("仅六十四卦可以派生互卦/变卦。");
  const mode = base.mode;
  if (mode !== "meihua" && mode !== "liuyao") throw new Error("请先切换为梅花或六爻模式。");

  const moving: number[] = [];
  base.lineAttrs?.forEach((attr, lineIndex) => {
    if (attr.dong === true) moving.push(lineIndex);
  });
  // 梅花单动爻：仅取最低爻位的动爻（防御历史多动数据）。
  if (mode === "meihua") moving.splice(1);

  const derived: GuaBlock[] = [];
  if (mode === "meihua") derived.push(deriveCard(huguaLines(base.lines), mode, "互卦"));
  if (mode === "liuyao" && moving.length === 0) {
    throw new Error("请先在属性中标记动爻，再派生变卦。");
  }
  if (moving.length > 0) derived.push(deriveCard(bianguaLines(base.lines, moving), mode, "变卦"));

  // 跳过本卦之后紧邻的旧派生卡，用新派生卡替换之。
  let end = index + 1;
  while (end < group.length) {
    const label = group[end]?.label;
    if (!label || !DERIVED_LABELS.has(label)) break;
    end += 1;
  }
  // 本卦若无标签则补「本卦」，与互卦/变卦对齐（已有自定义标签则保留）。
  const baseWithLabel: GuaBlock = base.label ? base : { ...base, label: "本卦" };
  return [...group.slice(0, index), baseWithLabel, ...derived, ...group.slice(end)];
}

