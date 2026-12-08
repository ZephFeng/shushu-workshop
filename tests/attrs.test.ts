import { describe, expect, it } from "vitest";
import { dizhiWuxing, formatLiuqinNayin, lineMarks, normalizeLineAttr, normalizeSiZhi } from "../src/core/attrs";

describe("纳甲与五行", () => {
  it("地支五行推导", () => {
    expect(dizhiWuxing("子")).toBe("水");
    expect(dizhiWuxing("未")).toBe("土");
    expect(dizhiWuxing("卯")).toBe("木");
    expect(dizhiWuxing("午")).toBe("火");
    expect(dizhiWuxing("申")).toBe("金");
    expect(dizhiWuxing("亥")).toBe("水");
    expect(dizhiWuxing("不存在")).toBe("");
  });

  it("六亲+纳甲合并显示（数据分离、视图合并）", () => {
    expect(formatLiuqinNayin({ liuqin: "父母", nayin: "甲子水" })).toBe("父母 甲子水");
    expect(formatLiuqinNayin({ liuqin: "官鬼", nayin: "寅木" })).toBe("官鬼 寅木");
    expect(formatLiuqinNayin({ liuqin: "父母", dizhi: "未" })).toBe("父母 未土");
    expect(formatLiuqinNayin({ nayin: "甲子水" })).toBe("甲子水");
    expect(formatLiuqinNayin({ liuqin: "兄弟" })).toBe("兄弟");
    expect(formatLiuqinNayin({})).toBe("");
  });

  it("四值清洗：保留非空字段、丢弃空白与未知键", () => {
    expect(normalizeSiZhi({ gongli: " 2026-12-08 22:52 ", sizhu: "", xunkong: "   ", extra: "x" })).toEqual({
      gongli: "2026-12-08 22:52",
    });
    expect(normalizeSiZhi({})).toBeNull();
  });

  it("伏藏字段可清洗与保留", () => {
    const attr = normalizeLineAttr({ liuqin: "妻财", dizhi: "子", fucang: "妻财子水", nayin: "甲子水" });
    expect(attr?.fucang).toBe("妻财子水");
    expect(attr?.nayin).toBe("甲子水");
    expect(normalizeLineAttr({ fucang: "   " })).toEqual({});
  });

  it("行标记：世应 + 动爻 O/X 可并存", () => {
    expect(lineMarks({ dong: true }, true, false, false)).toBe("O");
    expect(lineMarks({ dong: true }, false, false, false)).toBe("X");
    expect(lineMarks({ dong: true }, true, true, false)).toBe("世 O");
    expect(lineMarks({ dong: true }, false, false, true)).toBe("应 X");
    expect(lineMarks({}, false, false, true)).toBe("应");
    expect(lineMarks(undefined, true, false, false)).toBe("");
  });
});
