import { describe, expect, it } from "vitest";
import { computeSiZhi, formatGongli, lunarMonthLabel } from "../src/core/sizhi";

describe("四值排盘", () => {
  it("参考用例：2026-12-09 15:49", () => {
    expect(computeSiZhi({ year: 2026, month: 12, day: 9, hour: 15, minute: 49 })).toEqual({
      gongli: "2026-12-09 15:49",
      nongli: "丙午年 十一月 初一日 申时",
      sizhu: "丙午 庚子 丁巳 戊申",
      xunkong: "寅卯 辰巳 子丑 寅卯",
    });
  });

  it("晚子时：23:30 日柱按次日", () => {
    const result = computeSiZhi({ year: 2026, month: 12, day: 9, hour: 23, minute: 30 });
    expect(result.sizhu).toBe("丙午 庚子 戊午 壬子");
    expect(result.xunkong?.split(" ")[2]).toBe("子丑");
  });

  it("非法输入抛错", () => {
    expect(() => computeSiZhi({ year: 2026, month: 13, day: 9, hour: 15, minute: 49 })).toThrow();
    expect(() => computeSiZhi({ year: 2026, month: 12, day: 9, hour: 24, minute: 0 })).toThrow();
    expect(() => computeSiZhi({ year: 2026, month: 12, day: 9, hour: 15, minute: 60 })).toThrow();
  });

  it("农历月名与公历格式", () => {
    expect(lunarMonthLabel(1)).toBe("一月");
    expect(lunarMonthLabel(11)).toBe("十一月");
    expect(lunarMonthLabel(12)).toBe("十二月");
    expect(lunarMonthLabel(-4)).toBe("闰四月");
    expect(formatGongli({ year: 2026, month: 12, day: 9, hour: 15, minute: 49 })).toBe("2026-12-09 15:49");
  });
});
