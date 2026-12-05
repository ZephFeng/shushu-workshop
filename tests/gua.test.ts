import { describe, expect, it } from "vitest";
import {
  HEXAGRAMS,
  TRIGRAMS,
  guaFromLines,
  kindName,
  lineName,
  searchGua,
  suggestGua,
  toggleGuaLine,
  type Palace,
} from "../src/core/gua";

const T = { 乾: "111", 兑: "110", 离: "101", 震: "100", 巽: "011", 坎: "010", 艮: "001", 坤: "000" } as const;
type TrigramKey = keyof typeof T;
type ExpectedRow = readonly [TrigramKey, TrigramKey, string, Palace];

// Independent standard fixture: upper trigram, lower trigram, full name, palace.
const EXPECTED: readonly ExpectedRow[] = [
  ["乾", "乾", "乾为天", "乾宫"], ["乾", "兑", "天泽履", "艮宫"],
  ["乾", "离", "天火同人", "离宫"], ["乾", "震", "天雷无妄", "巽宫"],
  ["乾", "巽", "天风姤", "乾宫"], ["乾", "坎", "天水讼", "离宫"],
  ["乾", "艮", "天山遁", "乾宫"], ["乾", "坤", "天地否", "乾宫"],
  ["兑", "乾", "泽天夬", "坤宫"], ["兑", "兑", "兑为泽", "兑宫"],
  ["兑", "离", "泽火革", "坎宫"], ["兑", "震", "泽雷随", "震宫"],
  ["兑", "巽", "泽风大过", "震宫"], ["兑", "坎", "泽水困", "兑宫"],
  ["兑", "艮", "泽山咸", "兑宫"], ["兑", "坤", "泽地萃", "兑宫"],
  ["离", "乾", "火天大有", "乾宫"], ["离", "兑", "火泽睽", "艮宫"],
  ["离", "离", "离为火", "离宫"], ["离", "震", "火雷噬嗑", "巽宫"],
  ["离", "巽", "火风鼎", "离宫"], ["离", "坎", "火水未济", "离宫"],
  ["离", "艮", "火山旅", "离宫"], ["离", "坤", "火地晋", "乾宫"],
  ["震", "乾", "雷天大壮", "坤宫"], ["震", "兑", "雷泽归妹", "兑宫"],
  ["震", "离", "雷火丰", "坎宫"], ["震", "震", "震为雷", "震宫"],
  ["震", "巽", "雷风恒", "震宫"], ["震", "坎", "雷水解", "震宫"],
  ["震", "艮", "雷山小过", "兑宫"], ["震", "坤", "雷地豫", "震宫"],
  ["巽", "乾", "风天小畜", "巽宫"], ["巽", "兑", "风泽中孚", "艮宫"],
  ["巽", "离", "风火家人", "巽宫"], ["巽", "震", "风雷益", "巽宫"],
  ["巽", "巽", "巽为风", "巽宫"], ["巽", "坎", "风水涣", "离宫"],
  ["巽", "艮", "风山渐", "艮宫"], ["巽", "坤", "风地观", "乾宫"],
  ["坎", "乾", "水天需", "坤宫"], ["坎", "兑", "水泽节", "坎宫"],
  ["坎", "离", "水火既济", "坎宫"], ["坎", "震", "水雷屯", "坎宫"],
  ["坎", "巽", "水风井", "震宫"], ["坎", "坎", "坎为水", "坎宫"],
  ["坎", "艮", "水山蹇", "兑宫"], ["坎", "坤", "水地比", "坤宫"],
  ["艮", "乾", "山天大畜", "艮宫"], ["艮", "兑", "山泽损", "艮宫"],
  ["艮", "离", "山火贲", "艮宫"], ["艮", "震", "山雷颐", "巽宫"],
  ["艮", "巽", "山风蛊", "巽宫"], ["艮", "坎", "山水蒙", "离宫"],
  ["艮", "艮", "艮为山", "艮宫"], ["艮", "坤", "山地剥", "乾宫"],
  ["坤", "乾", "地天泰", "坤宫"], ["坤", "兑", "地泽临", "坤宫"],
  ["坤", "离", "地火明夷", "坎宫"], ["坤", "震", "地雷复", "坤宫"],
  ["坤", "巽", "地风升", "震宫"], ["坤", "坎", "地水师", "坎宫"],
  ["坤", "艮", "地山谦", "兑宫"], ["坤", "坤", "坤为地", "坤宫"],
];

describe("卦象标准数据", () => {
  it("包含 8 个经卦与 64 个不重名的重卦", () => {
    expect(TRIGRAMS).toHaveLength(8);
    expect(HEXAGRAMS).toHaveLength(64);
    expect(new Set(TRIGRAMS.map((gua) => gua.lines)).size).toBe(8);
    expect(new Set(HEXAGRAMS.map((gua) => gua.lines)).size).toBe(64);
    expect(new Set(HEXAGRAMS.map((gua) => gua.name)).size).toBe(64);
    expect(new Set(HEXAGRAMS.map((gua) => gua.shortName)).size).toBe(64);
  });

  it("逐卦符合独立标准名称、上下卦与卦宫表", () => {
    expect(EXPECTED).toHaveLength(64);
    for (const [upper, lower, name, palace] of EXPECTED) {
      const gua = guaFromLines(`${T[lower]}${T[upper]}`);
      expect(gua?.kind, name).toBe("hexagram");
      if (gua?.kind !== "hexagram") continue;
      expect(gua.name).toBe(name);
      expect(gua.palace).toBe(palace);
      expect(gua.upper.name).toBe(upper);
      expect(gua.lower.name).toBe(lower);
    }
  });

  it.each([
    ["111111", "乾为天", "乾宫"],
    ["000000", "坤为地", "坤宫"],
    ["111101", "火天大有", "乾宫"],
    ["111000", "地天泰", "坤宫"],
    ["100010", "水雷屯", "坎宫"],
  ])("已知卦例 %s", (lines, name, palace) => {
    const gua = guaFromLines(lines);
    expect(gua?.name).toBe(name);
    expect(gua?.palace).toBe(palace);
  });
});

describe("变爻", () => {
  it("八卦与六十四卦的每一位都可切换并往返", () => {
    for (const gua of [...TRIGRAMS, ...HEXAGRAMS]) {
      for (let index = 0; index < gua.lines.length; index += 1) {
        const changed = toggleGuaLine(gua.lines, index);
        expect(changed).toHaveLength(gua.lines.length);
        expect(changed).not.toBe(gua.lines);
        expect(guaFromLines(changed)).not.toBeNull();
        expect(toggleGuaLine(changed, index)).toBe(gua.lines);
      }
    }
  });

  it("乾为天点上爻变泽天夬，三爻乾点上爻变兑", () => {
    expect(guaFromLines(toggleGuaLine("111111", 5))?.name).toBe("泽天夬");
    expect(guaFromLines(toggleGuaLine("111111", 5))?.palace).toBe("坤宫");
    expect(guaFromLines(toggleGuaLine("111", 2))?.name).toBe("兑");
  });

  it("拒绝无效数据与越界爻位", () => {
    expect(() => toggleGuaLine("12a", 0)).toThrow();
    expect(() => toggleGuaLine("111", -1)).toThrow(RangeError);
    expect(() => toggleGuaLine("111", 3)).toThrow(RangeError);
  });
});

describe("名称查询", () => {
  it("支持全名、简称和空白归一化", () => {
    const short = searchGua("大有");
    const full = searchGua("  火天 大有  ");
    expect(short).toHaveLength(1);
    expect(full[0]?.lines).toBe(short[0]?.lines);
    expect(searchGua("天泽履")[0]?.name).toBe("履" === "履" ? "天泽履" : "");
  });

  it("乾等重名同时返回三爻卦和六十四卦", () => {
    const matches = searchGua("乾");
    expect(matches).toHaveLength(2);
    expect(new Set(matches.map((gua) => gua.kind))).toEqual(new Set(["trigram", "hexagram"]));
    expect(suggestGua("乾").slice(0, 2).map((gua) => kindName(gua.kind))).toEqual(["三爻卦", "六十四卦"]);
  });

  it("所有简称都能找回原卦，非法输入没有结果", () => {
    for (const gua of HEXAGRAMS) {
      expect(searchGua(gua.shortName).some((match) => match.lines === gua.lines)).toBe(true);
    }
    expect(searchGua("不存在的卦")).toEqual([]);
    expect(suggestGua("")).toEqual([]);
  });
});

describe("爻位名称", () => {
  it("三爻与六爻均正确命名", () => {
    expect([0, 1, 2].map((index) => lineName(index, 3))).toEqual(["初爻", "二爻", "上爻"]);
    expect([0, 1, 2, 3, 4, 5].map((index) => lineName(index, 6))).toEqual([
      "初爻", "二爻", "三爻", "四爻", "五爻", "上爻",
    ]);
  });
});
