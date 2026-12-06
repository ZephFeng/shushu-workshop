import { describe, expect, it } from "vitest";
import { guaFromLines, guaXing, HEXAGRAMS, TRIGRAMS, type Wuxing } from "../src/core/gua";

const TRIGRAM_WUXING: Readonly<Record<string, Wuxing>> = {
  乾: "metal",
  兑: "metal",
  离: "fire",
  震: "wood",
  巽: "wood",
  坎: "water",
  艮: "earth",
  坤: "earth",
};

describe("八卦五行", () => {
  it("八经卦五行映射正确", () => {
    expect(TRIGRAMS).toHaveLength(8);
    for (const trigram of TRIGRAMS) {
      expect(trigram.wuxing, trigram.name).toBe(TRIGRAM_WUXING[trigram.name]);
    }
  });

  it("六十四卦按上下卦取五行", () => {
    expect(HEXAGRAMS).toHaveLength(64);
    const cases: ReadonlyArray<readonly [string, string, Wuxing, Wuxing]> = [
      ["天泽履", "110111", "metal", "metal"],
      ["水山蹇", "001010", "water", "earth"],
      ["风火家人", "101011", "wood", "fire"],
      ["火水未济", "010101", "fire", "water"],
      ["地山谦", "001000", "earth", "earth"],
    ];
    for (const [name, lines, upper, lower] of cases) {
      const gua = guaFromLines(lines);
      expect(gua?.name).toBe(name);
      if (!gua || gua.kind !== "hexagram") continue;
      expect(gua.upper.wuxing).toBe(upper);
      expect(gua.lower.wuxing).toBe(lower);
    }
  });

  it("卦性：游魂、归魂与主卦", () => {
    const cases: ReadonlyArray<readonly [string, string, "游魂" | "归魂" | null]> = [
      ["火地晋", "000101", "游魂"],
      ["风泽中孚", "110011", "游魂"],
      ["火天大有", "111101", "归魂"],
      ["风山渐", "001011", "归魂"],
      ["乾为天", "111111", null],
      ["天泽履", "110111", null],
    ];
    for (const [name, lines, expected] of cases) {
      const gua = guaFromLines(lines);
      expect(gua?.name).toBe(name);
      if (!gua || gua.kind !== "hexagram") continue;
      expect(guaXing(gua)).toBe(expected);
    }
  });
});
