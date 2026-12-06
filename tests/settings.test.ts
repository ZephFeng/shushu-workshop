import { describe, expect, it } from "vitest";
import {
  DEFAULT_CARD_SCALE,
  MAX_CARD_SCALE,
  MIN_CARD_SCALE,
  normalizeCardScale,
} from "../src/core/settings";

describe("卡片缩放", () => {
  it("默认值在范围内", () => {
    expect(DEFAULT_CARD_SCALE).toBeGreaterThanOrEqual(MIN_CARD_SCALE);
    expect(DEFAULT_CARD_SCALE).toBeLessThanOrEqual(MAX_CARD_SCALE);
    expect(normalizeCardScale(undefined)).toBe(DEFAULT_CARD_SCALE);
  });

  it("收敛到 [0.5, 1.5] 并保留两位小数", () => {
    expect(normalizeCardScale(0.2)).toBe(MIN_CARD_SCALE);
    expect(normalizeCardScale(2)).toBe(MAX_CARD_SCALE);
    expect(normalizeCardScale(0.734)).toBe(0.73);
    expect(normalizeCardScale("0.8")).toBe(0.8);
  });

  it("非数字回退默认值", () => {
    expect(normalizeCardScale("abc")).toBe(DEFAULT_CARD_SCALE);
    expect(normalizeCardScale(Number.NaN)).toBe(DEFAULT_CARD_SCALE);
  });
});
