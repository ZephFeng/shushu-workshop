import { Menu } from "obsidian";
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
  readonly onShowText?: (index: number) => void;
  readonly onZhuangGuaBlock?: (index: number) => void;
  readonly onDeriveBlock?: (index: number) => void;
  readonly onRemoveBlock?: (index: number) => void;
  /** 组级模式（整组统一），切换时应用到所有卦。 */
  readonly mode?: GuaMode;
  readonly onModeChange?: (mode: GuaMode | undefined) => void;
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
    onShowText: options.onShowText
      ? () => options.onShowText?.(index)
      : undefined,
    onZhuangGua: options.onZhuangGuaBlock
      ? () => options.onZhuangGuaBlock?.(index)
      : undefined,
    onDerive: options.onDeriveBlock
      ? () => options.onDeriveBlock?.(index)
      : undefined,
    onRemove: options.onRemoveBlock
      ? () => options.onRemoveBlock?.(index)
      : undefined,
  };
}

function ganZhiGroups(text: string | undefined): string[] {
  if (!text) return [];
  return text.split(/\s+/).filter((item) => item.length >= 2);
}

function formatGongliText(text: string | undefined): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/.exec(text?.trim() ?? "");
  if (!match) return text ?? "";
  return `${match[1]}年${Number(match[2])}月${Number(match[3])}日 ${match[4]}:${match[5]}`;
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
  const addRow = (label: string, value: string): void => {
    bar.createDiv({ cls: "yigua-sizhi-label", text: label });
    bar.createDiv({ cls: "yigua-sizhi-value", text: value });
  };
  addRow("公历", sizhi?.gongli ? formatGongliText(sizhi.gongli) : "未填写");
  addRow("农历", sizhi?.nongli ?? "未填写");

  // 四柱：四列，每列干（上）/ 支（下）竖排。
  const bazi = ganZhiGroups(sizhi?.sizhu);
  bar.createDiv({ cls: "yigua-sizhi-label", text: "四柱" });
  const baziCols = bar.createDiv({ cls: "yigua-sizhi-cols" });
  if (bazi.length === 0) baziCols.createDiv({ cls: "yigua-sizhi-empty", text: "未填写" });
  for (const item of bazi) {
    const col = baziCols.createDiv({ cls: "yigua-sizhi-col" });
    col.createDiv({ text: item[0] ?? "" });
    col.createDiv({ text: item[1] ?? "" });
  }

  const xunkong = ganZhiGroups(sizhi?.xunkong);
  bar.createDiv({ cls: "yigua-sizhi-label", text: "旬空" });
  const xunkongCols = bar.createDiv({ cls: "yigua-sizhi-cols" });
  if (xunkong.length === 0) xunkongCols.createDiv({ cls: "yigua-sizhi-empty", text: "未填写" });
  for (const item of xunkong) xunkongCols.createDiv({ cls: "yigua-sizhi-col", text: item });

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
    if (options.onModeChange) {
      // 组级模式：整组统一，切换时应用到所有卦。chip + Obsidian Menu，弹层随主题。
      const modes: ReadonlyArray<readonly [string, string]> = [["", "普通"], ["meihua", "梅花"], ["liuyao", "六爻"]];
      const current = options.mode ?? "";
      const chip = header.createEl("button", {
        cls: "yigua-group-mode-button",
        text: modes.find(([value]) => value === current)?.[1] ?? "普通",
      });
      chip.type = "button";
      chip.disabled = options.pending === true;
      chip.setAttribute("aria-label", "整组模式");
      chip.setAttribute("aria-haspopup", "menu");
      // 组内含三爻卦时无法开启六爻。
      const liuyaoOk = group.every((block) => block.lines.length === 6);
      chip.addEventListener("click", () => {
        const menu = new Menu();
        for (const [value, text] of modes) {
          menu.addItem((item) =>
            item
              .setTitle(text)
              .setChecked(value === current)
              .setDisabled(value === "liuyao" && !liuyaoOk)
              .onClick(() => options.onModeChange?.(value === "" ? undefined : (value as GuaMode))),
          );
        }
        // 键盘触发的 click 坐标为 0，统一按 chip 矩形定位，菜单落在 chip 正下方。
        const rect = chip.getBoundingClientRect();
        menu.showAtPosition({ x: rect.left, y: rect.bottom }, chip.ownerDocument);
      });
    }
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
