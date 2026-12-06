import type { GuaBlock, GuaMode } from "../core/block";
import type { LineAttrPatch } from "../core/attrs";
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

  const groupEl = container.createDiv({ cls: "yigua-group" });
  groupEl.style.setProperty("--yigua-card-scale", String(options.cardScale ?? 1));
  group.forEach((block, index) => {
    const card = groupEl.createDiv();
    renderGua(card, buildCardOptions(block, index, options));
  });
}
