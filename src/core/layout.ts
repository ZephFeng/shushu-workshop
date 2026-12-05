import type { GuaBlock } from "./block";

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
  return group.filter((_, blockIndex) => blockIndex !== index);
}

/** Which trigram is 用 in 梅花 mode: the side containing the moving line. */
export function meihuaYongSide(block: GuaBlock): "upper" | "lower" | null {
  if (block.mode !== "meihua") return null;
  const moving = (block.lineAttrs ?? []).findIndex((attr) => attr.dong === true);
  if (moving < 0) return null;
  return moving < 3 ? "lower" : "upper";
}

