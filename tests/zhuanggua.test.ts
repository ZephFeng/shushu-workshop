import { describe, expect, it } from "vitest";
import {
  assembleLiuyao,
  fushenForLines,
  liuqinFor,
  liuShenFor,
  nayinForLines,
  parseDayGan,
  resolveZhuangGuaContext,
  shiYingFor,
} from "../src/core/zhuanggua";
import { guaFromLines, guaXing, HEXAGRAMS, type Palace } from "../src/core/gua";
import {
  createGuaBlock,
  parseGroupSource,
  serializeGroupSource,
  setBlockLineAttr,
  setBlockMeta,
  setGuaMode,
  type GuaBlock,
} from "../src/core/block";
import { deriveGroupBlock } from "../src/core/layout";
import { formatLiuqinNayin, type GuaSiZhi } from "../src/core/attrs";

const liuyao = (lines: string): GuaBlock => setGuaMode(createGuaBlock(lines), "liuyao");

function hexagramLines(name: string): string {
  const gua = HEXAGRAMS.find((item) => item.name === name);
  if (!gua) throw new Error(`测试数据缺少卦：${name}`);
  return gua.lines;
}

describe("纳甲表", () => {
  const expected: readonly (readonly [string, readonly string[]])[] = [
    ["乾为天", ["甲子水", "甲寅木", "甲辰土", "壬午火", "壬申金", "壬戌土"]],
    ["坤为地", ["乙未土", "乙巳火", "乙卯木", "癸丑土", "癸亥水", "癸酉金"]],
    ["震为雷", ["庚子水", "庚寅木", "庚辰土", "庚午火", "庚申金", "庚戌土"]],
    ["巽为风", ["辛丑土", "辛亥水", "辛酉金", "辛未土", "辛巳火", "辛卯木"]],
    ["坎为水", ["戊寅木", "戊辰土", "戊午火", "戊申金", "戊戌土", "戊子水"]],
    ["离为火", ["己卯木", "己丑土", "己亥水", "己酉金", "己未土", "己巳火"]],
    ["艮为山", ["丙辰土", "丙午火", "丙申金", "丙戌土", "丙子水", "丙寅木"]],
    ["兑为泽", ["丁巳火", "丁卯木", "丁丑土", "丁亥水", "丁酉金", "丁未土"]],
  ];
  for (const [name, rows] of expected) {
    it(`${name} 六爻干支`, () => {
      expect(nayinForLines(hexagramLines(name)).map((item) => item.nayin)).toEqual(rows);
    });
  }

  it("混合卦上下卦各按本表（水雷屯：下震庚子寅辰、上坎戊申戌子）", () => {
    expect(nayinForLines(hexagramLines("水雷屯")).map((item) => item.nayin)).toEqual([
      "庚子水", "庚寅木", "庚辰土", "戊申金", "戊戌土", "戊子水",
    ]);
  });

  it("三爻卦无法纳甲", () => {
    expect(() => nayinForLines("111")).toThrow();
  });
});

describe("六亲", () => {
  const matrix: Readonly<Record<string, Readonly<Record<string, string>>>> = {
    木: { 木: "兄弟", 火: "子孙", 土: "妻财", 金: "官鬼", 水: "父母" },
    火: { 火: "兄弟", 土: "子孙", 金: "妻财", 水: "官鬼", 木: "父母" },
    土: { 土: "兄弟", 金: "子孙", 水: "妻财", 木: "官鬼", 火: "父母" },
    金: { 金: "兄弟", 水: "子孙", 木: "妻财", 火: "官鬼", 土: "父母" },
    水: { 水: "兄弟", 木: "子孙", 火: "妻财", 土: "官鬼", 金: "父母" },
  };
  for (const [palace, row] of Object.entries(matrix)) {
    for (const [line, qin] of Object.entries(row)) {
      it(`${palace}宫见${line}爻为${qin}`, () => {
        expect(liuqinFor(palace, line)).toBe(qin);
      });
    }
  }

  it("乾为天整卦六亲（子孙妻财父母官鬼兄弟父母）", () => {
    const block = assembleLiuyao(liuyao(hexagramLines("乾为天")), { palace: "乾宫", derived: false }).block;
    expect(block.lineAttrs?.map((attr) => attr.liuqin)).toEqual([
      "子孙", "妻财", "父母", "官鬼", "兄弟", "父母",
    ]);
  });
});

describe("世应（64 卦全覆盖）", () => {
  // 京房八宫卦序：本宫、一世…五世、游魂、归魂；世爻序 [5,0,1,2,3,4,3,2]。
  const palaceOrder: readonly (readonly [Palace, readonly string[]])[] = [
    ["乾宫", ["乾为天", "天风姤", "天山遁", "天地否", "风地观", "山地剥", "火地晋", "火天大有"]],
    ["兑宫", ["兑为泽", "泽水困", "泽地萃", "泽山咸", "水山蹇", "地山谦", "雷山小过", "雷泽归妹"]],
    ["离宫", ["离为火", "火山旅", "火风鼎", "火水未济", "山水蒙", "风水涣", "天水讼", "天火同人"]],
    ["震宫", ["震为雷", "雷地豫", "雷水解", "雷风恒", "地风升", "水风井", "泽风大过", "泽雷随"]],
    ["巽宫", ["巽为风", "风天小畜", "风火家人", "风雷益", "天雷无妄", "火雷噬嗑", "山雷颐", "山风蛊"]],
    ["坎宫", ["坎为水", "水泽节", "水雷屯", "水火既济", "泽火革", "雷火丰", "地火明夷", "地水师"]],
    ["艮宫", ["艮为山", "山火贲", "山天大畜", "山泽损", "火泽睽", "天泽履", "风泽中孚", "风山渐"]],
    ["坤宫", ["坤为地", "地雷复", "地泽临", "地天泰", "雷天大壮", "泽天夬", "水天需", "水地比"]],
  ];
  const shiByPosition = [5, 0, 1, 2, 3, 4, 3, 2] as const;

  it("每宫八卦世应合宫序，且 64 卦不重不漏", () => {
    const seen = new Set<string>();
    for (const [palace, names] of palaceOrder) {
      names.forEach((name, position) => {
        const lines = hexagramLines(name);
        seen.add(lines);
        const gua = guaFromLines(lines);
        if (!gua || gua.kind !== "hexagram") throw new Error(`无效卦：${name}`);
        expect(gua.palace, name).toBe(palace);
        const shi = shiByPosition[position] ?? -1;
        expect(shiYingFor(lines), name).toEqual({ shi, ying: (shi + 3) % 6 });
      });
    }
    expect(seen.size).toBe(64);
  });

  it("游魂/归魂与 guaXing 独立交叉验证", () => {
    for (const [, names] of palaceOrder) {
      const youHun = guaFromLines(hexagramLines(names[6] ?? ""));
      const guiHun = guaFromLines(hexagramLines(names[7] ?? ""));
      if (!youHun || youHun.kind !== "hexagram" || !guiHun || guiHun.kind !== "hexagram") {
        throw new Error("游魂/归魂测试数据无效");
      }
      expect(guaXing(youHun)).toBe("游魂");
      expect(guaXing(guiHun)).toBe("归魂");
      expect(shiYingFor(youHun.lines)?.shi).toBe(3);
      expect(shiYingFor(guiHun.lines)?.shi).toBe(2);
    }
  });

  it("全部 64 卦均可判定世应", () => {
    for (const gua of HEXAGRAMS) {
      expect(shiYingFor(gua.lines), gua.name).not.toBeNull();
    }
  });

  it("三爻卦返回 null", () => {
    expect(shiYingFor("111")).toBeNull();
  });
});

describe("六神", () => {
  const cases: readonly (readonly [readonly string[], readonly string[]])[] = [
    [["甲", "乙"], ["青龙", "朱雀", "勾陈", "螣蛇", "白虎", "玄武"]],
    [["丙", "丁"], ["朱雀", "勾陈", "螣蛇", "白虎", "玄武", "青龙"]],
    [["戊"], ["勾陈", "螣蛇", "白虎", "玄武", "青龙", "朱雀"]],
    [["己"], ["螣蛇", "白虎", "玄武", "青龙", "朱雀", "勾陈"]],
    [["庚", "辛"], ["白虎", "玄武", "青龙", "朱雀", "勾陈", "螣蛇"]],
    [["壬", "癸"], ["玄武", "青龙", "朱雀", "勾陈", "螣蛇", "白虎"]],
  ];
  for (const [gans, sequence] of cases) {
    for (const gan of gans) {
      it(`${gan}日起 ${sequence[0]}`, () => {
        expect(liuShenFor(gan)).toEqual(sequence);
      });
    }
  }

  it("非天干日报错", () => {
    expect(() => liuShenFor("子")).toThrow();
  });
});

describe("伏神", () => {
  const cases: readonly (readonly [string, Palace, Readonly<Record<number, string>>])[] = [
    ["天风姤", "乾宫", { 1: "妻财寅木" }],
    ["天山遁", "乾宫", { 0: "子孙子水", 1: "妻财寅木" }],
    ["地天泰", "坤宫", { 1: "父母巳火" }],
    ["水雷屯", "坎宫", { 2: "妻财午火" }],
    ["火山旅", "离宫", { 0: "父母卯木", 2: "官鬼亥水" }],
  ];
  for (const [name, palace, expected] of cases) {
    it(`${name} 伏神`, () => {
      const result = fushenForLines(hexagramLines(name), palace);
      const actual: Record<number, string> = {};
      result.forEach((value, index) => {
        if (value) actual[index] = value;
      });
      expect(actual).toEqual(expected);
    });
  }

  it("八纯卦六亲齐全，无伏神", () => {
    for (const gua of HEXAGRAMS) {
      if (gua.upper.name !== gua.lower.name) continue;
      expect(fushenForLines(gua.lines, gua.palace).every((value) => value === undefined), gua.name).toBe(true);
    }
  });

  // 「重复六亲取最低爻位」为防御规则：八纯卦中重复的六亲恒为土行六亲，
  // 而任何卦纳甲必含土支（辰戌丑未），故实际数据不可达，无需实例测试。
});

describe("日干解析", () => {
  it("标准四柱取第三柱首字", () => {
    expect(parseDayGan("丙午 庚子 丙辰 己亥")).toBe("丙");
  });
  it("全角空格与多余空白", () => {
    expect(parseDayGan("丙午　庚子　丙辰　己亥")).toBe("丙");
    expect(parseDayGan("  丙午  庚子\t丙辰 己亥 \n")).toBe("丙");
  });
  it("单字日柱可接受", () => {
    expect(parseDayGan("丙午 庚子 丙")).toBe("丙");
  });
  it("按位取第三柱，不校验前两柱", () => {
    expect(parseDayGan("你好 世界 丙辰")).toBe("丙");
  });
  it("空/缺失/不足三柱返回 undefined", () => {
    expect(parseDayGan(undefined)).toBeUndefined();
    expect(parseDayGan("")).toBeUndefined();
    expect(parseDayGan("   ")).toBeUndefined();
    expect(parseDayGan("丙午 庚子")).toBeUndefined();
  });
  it("第三柱首字非干或第二字非支返回 undefined", () => {
    expect(parseDayGan("丙午 庚子 子辰")).toBeUndefined();
    expect(parseDayGan("丙午 庚子 丙X")).toBeUndefined();
  });
});

describe("装卦上下文", () => {
  const sizhi: GuaSiZhi = { sizhu: "丙午 庚子 丙辰 己亥" };

  it("本卦卡用自身宫并解析日干", () => {
    const group = [liuyao(hexagramLines("天风姤"))];
    const context = resolveZhuangGuaContext(group, 0, sizhi);
    expect(context).toEqual({ palace: "乾宫", dayGan: "丙", derived: false });
  });

  it("变卦六亲按本卦宫而非自身宫（姤之讼：讼自身离宫，从本卦乾宫）", () => {
    const base = setBlockLineAttr(liuyao(hexagramLines("天风姤")), 2, { dong: true });
    const group = deriveGroupBlock([base], 0);
    expect(group[1]?.label).toBe("变卦");
    expect(group[1]?.lines).toBe(hexagramLines("天水讼"));
    const context = resolveZhuangGuaContext(group, 1, sizhi);
    expect(context.palace).toBe("乾宫");
    expect(context.derived).toBe(true);
    expect(context.dayGan).toBeUndefined();
    const result = assembleLiuyao(group[1] as GuaBlock, context);
    // 讼纳甲：戊寅/戊辰/戊午/壬午/壬申/壬戌；乾宫金论：妻财/父母/官鬼/官鬼/兄弟/父母。
    expect(result.block.lineAttrs?.map((attr) => attr.liuqin)).toEqual([
      "妻财", "父母", "官鬼", "官鬼", "兄弟", "父母",
    ]);
    expect(result.block.lineAttrs?.[0]?.nayin).toBe("戊寅木");
    expect(result.block.meta).toBeUndefined();
    expect(result.block.lineAttrs?.every((attr) => !attr.liushen && !attr.fucang)).toBe(true);
    expect(result.liuShenSkipped).toBe(false);
  });

  it("组内无本卦时回退自身宫", () => {
    const orphan = { ...liuyao(hexagramLines("天水讼")), label: "变卦" };
    const context = resolveZhuangGuaContext([orphan], 0);
    expect(context.palace).toBe("离宫");
    expect(context.derived).toBe(true);
  });

  it("本卦取第一张非派生卡（派生卡在前也能找到）", () => {
    const derived = { ...liuyao(hexagramLines("天水讼")), label: "变卦" };
    const base = { ...liuyao(hexagramLines("天风姤")), label: "问事" };
    const context = resolveZhuangGuaContext([derived, base], 0);
    expect(context.palace).toBe("乾宫");
  });
});

describe("覆盖语义", () => {
  function manualBlock(): GuaBlock {
    let block = liuyao(hexagramLines("乾为天"));
    block = setBlockMeta(block, { shi: [0, 1], ying: [4] });
    block = setBlockLineAttr(block, 0, { liuqin: "父母", nayin: "手工", fucang: "旧伏", liushen: "玄武", dong: true });
    block = setBlockLineAttr(block, 3, { dong: true });
    return { ...block, label: "问事", notes: ["初爻备注", "", "", "", "", ""] };
  }

  it("有日干：全量覆盖，动爻/标签/备注保留，世应重置单值", () => {
    const result = assembleLiuyao(manualBlock(), { palace: "乾宫", dayGan: "丙", derived: false });
    const block = result.block;
    expect(result.liuShenSkipped).toBe(false);
    expect(block.lineAttrs?.[0]).toEqual({
      liuqin: "子孙", dizhi: "子", nayin: "甲子水", dong: true, liushen: "朱雀",
    });
    expect(block.lineAttrs?.[3]?.dong).toBe(true);
    expect(block.lineAttrs?.map((attr) => attr.liushen)).toEqual([
      "朱雀", "勾陈", "螣蛇", "白虎", "玄武", "青龙",
    ]);
    // 乾为天六亲齐全，旧伏神被清除。
    expect(block.lineAttrs?.every((attr) => attr.fucang === undefined)).toBe(true);
    expect(block.meta).toEqual({ shi: [5], ying: [2] });
    expect(block.label).toBe("问事");
    expect(block.notes[0]).toBe("初爻备注");
    expect(block.lines).toBe(hexagramLines("乾为天"));
    expect(block.mode).toBe("liuyao");
  });

  it("无日干：跳过六神保留旧值，其余照装，liuShenSkipped 为 true", () => {
    const result = assembleLiuyao(manualBlock(), { palace: "乾宫", derived: false });
    expect(result.liuShenSkipped).toBe(true);
    expect(result.block.lineAttrs?.[0]?.liushen).toBe("玄武");
    expect(result.block.lineAttrs?.[0]?.nayin).toBe("甲子水");
    expect(result.block.meta).toEqual({ shi: [5], ying: [2] });
  });

  it("派生卡清除旧手工六神/伏神/世应，保留动爻", () => {
    let derived: GuaBlock = { ...liuyao(hexagramLines("天水讼")), label: "变卦" };
    derived = setBlockMeta(derived, { shi: [0], ying: [3] });
    derived = setBlockLineAttr(derived, 0, { liushen: "青龙", fucang: "旧伏", dong: true });
    const result = assembleLiuyao(derived, { palace: "乾宫", dayGan: "丙", derived: true });
    expect(result.block.meta).toBeUndefined();
    expect(result.block.lineAttrs?.[0]).toEqual({ liuqin: "妻财", dizhi: "寅", nayin: "戊寅木", dong: true });
    expect(result.liuShenSkipped).toBe(false);
  });

  it("非六爻模式或三爻卦拒绝装卦", () => {
    expect(() => assembleLiuyao(createGuaBlock("111111"), { palace: "乾宫", derived: false })).toThrow();
    expect(() => assembleLiuyao(setGuaMode(createGuaBlock("111"), "meihua"), { palace: "乾宫", derived: false })).toThrow();
  });
});

describe("序列化往返", () => {
  it("装卦产物经序列化/重解析深相等（含四值顶层 map）", () => {
    const sizhi: GuaSiZhi = { gongli: "2026-12-08 22:52", sizhu: "丙午 庚子 丙辰 己亥", xunkong: "寅卯" };
    const group = [
      assembleLiuyao(liuyao(hexagramLines("天山遁")), { palace: "乾宫", dayGan: "丙", derived: false }).block,
    ];
    const source = serializeGroupSource(group, sizhi);
    const parsed = parseGroupSource(source);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.blocks).toEqual(group);
    expect(parsed.sizhi).toEqual(sizhi);
  });

  it("六亲与纳甲合并显示", () => {
    const block = assembleLiuyao(liuyao(hexagramLines("乾为天")), { palace: "乾宫", derived: false }).block;
    expect(formatLiuqinNayin(block.lineAttrs?.[0] ?? {})).toBe("子孙 甲子水");
  });
});
