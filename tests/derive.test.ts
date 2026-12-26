import { describe, expect, it } from "vitest";
import { bianguaLines, huguaLines } from "../src/core/gua";
import {
  createGuaBlock,
  setBlockLineAttr,
  setGuaMode,
  type GuaBlock,
} from "../src/core/block";
import { deriveGroupBlock, isDerivedLabel, removeGroupBlock } from "../src/core/layout";

function withDong(block: GuaBlock, index: number): GuaBlock {
  return setBlockLineAttr(block, index, { dong: true });
}

const meihua = (lines: string): GuaBlock => setGuaMode(createGuaBlock(lines), "meihua");
const liuyao = (lines: string): GuaBlock => setGuaMode(createGuaBlock(lines), "liuyao");

describe("互卦 / 变卦算法", () => {
  it("互卦取二三四爻为下互、三四五爻为上互（火天大有→泽天夬）", () => {
    expect(huguaLines("111101")).toBe("111110");
  });

  it("变卦将动爻阴阳互变（三爻动→火泽睽）", () => {
    expect(bianguaLines("111101", [2])).toBe("110101");
  });

  it("变卦支持多动爻", () => {
    // 初爻、上爻同动
    expect(bianguaLines("111101", [0, 5])).toBe("011100");
  });

  it("互卦仅支持六十四卦", () => {
    expect(() => huguaLines("111")).toThrow();
  });
});

describe("派生到卦象组", () => {
  it("梅花有动爻：生成本/互/变三卡并打标签", () => {
    const base = withDong(meihua("111101"), 2);
    const result = deriveGroupBlock([base], 0);
    expect(result).toHaveLength(3);
    expect(result[0]?.label).toBe("本卦");
    expect(result[1]?.label).toBe("互卦");
    expect(result[1]?.lines).toBe("111110");
    expect(result[1]?.mode).toBe("meihua");
    expect(result[2]?.label).toBe("变卦");
    expect(result[2]?.lines).toBe("110101");
    expect(result[2]?.mode).toBe("meihua");
  });

  it("本卦已有自定义标签时保留不覆盖", () => {
    const base = { ...withDong(meihua("111101"), 2), label: "问事业" };
    const result = deriveGroupBlock([base], 0);
    expect(result[0]?.label).toBe("问事业");
  });

  it("梅花无动爻：仅生成互卦", () => {
    const result = deriveGroupBlock([meihua("111101")], 0);
    expect(result).toHaveLength(2);
    expect(result[1]?.label).toBe("互卦");
    expect(result[1]?.lines).toBe("111110");
  });

  it("六爻有动爻：仅生成变卦", () => {
    const base = withDong(liuyao("111101"), 2);
    const result = deriveGroupBlock([base], 0);
    expect(result).toHaveLength(2);
    expect(result[1]?.label).toBe("变卦");
    expect(result[1]?.lines).toBe("110101");
    expect(result[1]?.mode).toBe("liuyao");
  });

  it("六爻无动爻：提示需先标记动爻", () => {
    expect(() => deriveGroupBlock([liuyao("111101")], 0)).toThrow();
  });

  it("重复派生幂等：替换旧互/变卡而不堆叠", () => {
    const base = withDong(meihua("111101"), 2);
    const once = deriveGroupBlock([base], 0);
    const twice = deriveGroupBlock(once, 0);
    expect(twice).toHaveLength(3);
    expect(twice[1]?.lines).toBe("111110");
    expect(twice[2]?.lines).toBe("110101");
  });

  it("梅花删除原本卦后，首位互卦成为新本卦并可重新派生", () => {
    const original = deriveGroupBlock([withDong(meihua("111101"), 2)], 0);
    const remaining = removeGroupBlock(original, 0);
    expect(remaining.map((block) => block.label)).toEqual(["本卦", "变卦"]);

    const rederived = deriveGroupBlock(remaining, 0);
    expect(rederived.map((block) => block.label)).toEqual(["本卦", "互卦"]);
    expect(rederived[0]?.lines).toBe(remaining[0]?.lines);
  });

  it("六爻删除原本卦后，原变卦成为新本卦并可重新派生", () => {
    const original = deriveGroupBlock([withDong(liuyao("111101"), 2)], 0);
    const remaining = removeGroupBlock(original, 0);
    expect(remaining).toHaveLength(1);
    expect(remaining[0]?.label).toBe("本卦");

    const rederived = deriveGroupBlock([withDong(remaining[0]!, 0)], 0);
    expect(rederived.map((block) => block.label)).toEqual(["本卦", "变卦"]);
  });

  it("普通模式与三爻卦不可派生", () => {
    expect(() => deriveGroupBlock([createGuaBlock("111101")], 0)).toThrow();
    expect(() => deriveGroupBlock([meihua("111")], 0)).toThrow();
  });
});

describe("isDerivedLabel", () => {
  it("互卦/变卦为派生卡；本卦/无标签/自定义标签不是", () => {
    expect(isDerivedLabel("互卦")).toBe(true);
    expect(isDerivedLabel("变卦")).toBe(true);
    expect(isDerivedLabel("本卦")).toBe(false);
    expect(isDerivedLabel(undefined)).toBe(false);
    expect(isDerivedLabel("问事业")).toBe(false);
  });
});
