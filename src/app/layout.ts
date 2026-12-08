import type { GuaBlock, GuaMode } from "../core/block";
import type { GuaSiZhi, LineAttrPatch } from "../core/attrs";
import type { GuaGroup } from "../core/layout";
import { renderGua, type GuaRenderOptions } from "../ui/gua-renderer";

export interface GuaGroupRenderOptions {
  readonly interactive?: boolean;
  readonly selectedBlock?: number | null;
  readonly selectedLine?: number | null;
  readonly pendingBlock?: number | null;
  readonly pending?: boolean;
  readonly cardScale?: number;
  readonly onSelectBlock?: (index: number) => void;
  readonly onLineClick?: (index: number, lineIndex: number, shiftKey?: boolean) => void;
  readonly onNoteChange?: (index: number, lineIndex: number, text: string) => void;
  readonly onAddBlock?: () => void;
  readonly onLineAttr?: (index: number, lineIndex: number, patch: LineAttrPatch) => void;
  readonly onShiYing?: (index: number, lineIndex: number) => void;
  readonly onModeChange?: (index: number, mode: GuaMode | undefined) => void;
  readonly onDeriveBlock?: (index: number) => void;
  readonly onRemoveBlock?: (index: number) => void;
  /** 组级四值（起卦时间信息），可选。 */
  readonly sizhi?: GuaSiZhi;
  /** 编辑态点击「四值」按钮。 */
  readonly onEditSiZhi?: () => void;
}

function buildCardOptions(
  block: GuaBlock,
  index: number,
  options: GuaGroupRenderOptions,
): GuaRenderOptions {
  return {
    block,
    interactive: options.interactive,
    selectedGua: options.selectedBlock === index,
    selectedLine: options.selectedBlock === index ? options.selectedLine : null,
    pending: options.pending === true || options.pendingBlock === index,
    onSelectGua: options.onSelectBlock
      ? () => options.onSelectBlock?.(index)
      : undefined,
    onLineClick: options.onLineClick
      ? (lineIndex: number, shiftKey?: boolean) => options.onLineClick?.(index, lineIndex, shiftKey)
      : undefined,
    onNoteChange: options.onNoteChange
      ? (lineIndex: number, text: string) => options.onNoteChange?.(index, lineIndex, text)
      : undefined,
    onLineAttr: options.onLineAttr
      ? (lineIndex: number, patch: LineAttrPatch) => options.onLineAttr?.(index, lineIndex, patch)
      : undefined,
    onShiYing: options.onShiYing
      ? (lineIndex: number) => options.onShiYing?.(index, lineIndex)
      : undefined,
    onModeChange: options.onModeChange
      ? (mode: GuaMode | undefined) => options.onModeChange?.(index, mode)
      : undefined,
    onDerive: options.onDeriveBlock
      ? () => options.onDeriveBlock?.(index)
      : undefined,
    onRemove: options.onRemoveBlock
      ? () => options.onRemoveBlock?.(index)
      : undefined,
  };
}

function appendSiZhiBar(container: HTMLElement, group: GuaGroup, options: GuaGroupRenderOptions): void {
  // 四值只服务排卦（梅花/六爻）；普通模式仅展示卦，不显示。
  const hasPaiPan = group.some((block) => block.mode === "meihua" || block.mode === "liuyao");
  if (!hasPaiPan) return;

  const sizhi = options.sizhi;
  const has = Boolean(sizhi && (sizhi.gongli || sizhi.nongli || sizhi.sizhu || sizhi.xunkong));
  const editable = options.interactive === true && options.onEditSiZhi !== undefined;
  if (!has && !editable) return;

  const bar = container.createDiv({ cls: "yigua-sizhi-bar" });
  const line1 = [
    sizhi?.gongli ? `公历 ${sizhi.gongli}` : "",
    sizhi?.nongli ? `农历 ${sizhi.nongli}` : "",
  ].filter(Boolean).join(" · ");
  const line2 = [
    sizhi?.sizhu ? `四柱 ${sizhi.sizhu}` : "",
    sizhi?.xunkong ? `旬空 ${sizhi.xunkong}` : "",
  ].filter(Boolean).join(" · ");
  if (line1) bar.createDiv({ cls: "yigua-sizhi-line", text: line1 });
  if (line2) bar.createDiv({ cls: "yigua-sizhi-line", text: line2 });
  if (!has) bar.createDiv({ cls: "yigua-sizhi-line is-empty", text: "四值未填写" });
  if (editable) {
    const btn = bar.createEl("button", { cls: "yigua-sizhi-edit", text: has ? "编辑" : "填写" });
    btn.type = "button";
    btn.addEventListener("click", () => options.onEditSiZhi?.());
  }
}

/**
 * Render one gua group inside a single yigua code block. The group owns the
 * flex container, so wrapping and top alignment do not depend on Obsidian
 * parent nodes or blank lines between separate code blocks.
 */
export function renderGuaGroup(
  container: HTMLElement,
  group: GuaGroup,
  options: GuaGroupRenderOptions,
): void {
  container.replaceChildren();
  container.classList.add("yigua-codeblock");

  if (options.interactive && options.onAddBlock) {
    const header = container.createDiv({ cls: "yigua-group-header" });
    const button = header.createEl("button", {
      cls: "yigua-group-add-button",
      text: "添加卦象",
    });
    button.type = "button";
    button.addEventListener("click", () => options.onAddBlock?.());
  }

  appendSiZhiBar(container, group, options);

  const groupEl = container.createDiv({ cls: "yigua-group" });
  groupEl.style.setProperty("--yigua-card-scale", String(options.cardScale ?? 1));
  group.forEach((block, index) => {
    const card = groupEl.createDiv();
    renderGua(card, buildCardOptions(block, index, options));
  });
}
