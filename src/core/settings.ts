/** 卡片缩放范围与默认值，供设置页与渲染层共用。 */
export const MIN_CARD_SCALE = 0.5;
export const MAX_CARD_SCALE = 1.5;
export const DEFAULT_CARD_SCALE = 1;

/** 将任意输入收敛为合法的卡片缩放倍数（保留两位小数）。 */
export function normalizeCardScale(value: unknown): number {
  const scale = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(scale)) return DEFAULT_CARD_SCALE;
  const rounded = Math.round(scale * 100) / 100;
  return Math.min(MAX_CARD_SCALE, Math.max(MIN_CARD_SCALE, rounded));
}
