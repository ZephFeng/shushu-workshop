import { ItemView, type WorkspaceLeaf } from "obsidian";
import type { GuaBlock } from "../core/block";
import { getGuaTextModel, resolveGuaTextIndex, type GuaTextLine } from "../core/gua-text";
import type { GuaGroup } from "../core/layout";

export const VIEW_TYPE_GUA_TEXT = "shushu-workshop-gua-text";

export class GuaTextView extends ItemView {
  private group: GuaGroup = [];
  private activeIndex: number | null = null;

  constructor(leaf: WorkspaceLeaf) {
    super(leaf);
  }

  override getViewType(): string {
    return VIEW_TYPE_GUA_TEXT;
  }

  override getDisplayText(): string {
    return "术数工坊 · 经文";
  }

  override getIcon(): string {
    return "book-open";
  }

  override async onOpen(): Promise<void> {
    this.render();
  }

  override async onClose(): Promise<void> {
    this.group = [];
    this.activeIndex = null;
    this.contentEl.empty();
  }

  setGroup(group: GuaGroup, index: number): void {
    if (group.length === 0) {
      this.clear();
      return;
    }
    this.group = group;
    this.activeIndex = Number.isInteger(index)
      ? Math.min(Math.max(index, 0), group.length - 1)
      : 0;
    this.render();
  }

  updateGroup(group: GuaGroup): void {
    const nextIndex = this.activeIndex === null
      ? (group.length > 0 ? 0 : null)
      : resolveGuaTextIndex(this.group, group, this.activeIndex);
    this.group = group;
    this.activeIndex = nextIndex;
    this.render();
  }

  clear(): void {
    this.group = [];
    this.activeIndex = null;
    this.render();
  }

  private render(): void {
    this.contentEl.addClass("yigua-text-view");
    this.contentEl.empty();
    const block = this.activeIndex === null ? undefined : this.group[this.activeIndex];
    if (!block) {
      this.contentEl.createDiv({
        cls: "yigua-text-empty",
        text: "点击卦象卡片或右侧预览的“经文”按钮，在这里查看卦辞、爻辞。",
      });
      return;
    }

    if (this.group.length > 1) this.renderTabs();
    const model = getGuaTextModel(block);
    if (!model) {
      this.contentEl.createDiv({ cls: "yigua-error", text: "未找到此卦的卦辞、爻辞。" });
      return;
    }

    const header = this.contentEl.createDiv({ cls: "yigua-text-header" });
    header.createEl("h2", { cls: "yigua-text-title", text: model.name });
    if (block.label) header.createDiv({ cls: "yigua-text-subtitle", text: block.label });

    const body = this.contentEl.createDiv({ cls: "yigua-text-body" });
    const judgment = body.createDiv({ cls: "yigua-text-judgment" });
    judgment.createEl("h3", { text: "卦辞" });
    judgment.createEl("p", { text: model.guaci });

    const list = body.createDiv({ cls: "yigua-text-yaos" });
    // 与卦画一致：上爻在顶部、初爻在底部；底层数据仍保持初到上。
    for (const line of [...model.yaoci].reverse()) this.renderLine(list, line);
    if (model.extra) this.renderLine(list, model.extra);
  }

  private renderTabs(): void {
    const tabs = this.contentEl.createDiv({ cls: "yigua-text-tabs" });
    tabs.setAttribute("role", "tablist");
    this.group.forEach((block, index) => {
      const active = index === this.activeIndex;
      const tab = tabs.createEl("button", {
        cls: `yigua-text-tab${active ? " is-active" : ""}`,
        text: this.tabLabel(block, index),
      });
      tab.type = "button";
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-selected", String(active));
      tab.addEventListener("click", () => {
        this.activeIndex = index;
        this.render();
      });
    });
  }

  private tabLabel(block: GuaBlock, index: number): string {
    return block.label ?? getGuaTextModel(block)?.name ?? `卦象 ${index + 1}`;
  }

  private renderLine(parent: HTMLElement, line: GuaTextLine): void {
    const row = parent.createDiv({ cls: `yigua-text-yao${line.dong ? " is-dong" : ""}` });
    row.createSpan({ cls: "yigua-text-yao-label", text: line.label });
    row.createDiv({ cls: "yigua-text-yao-value", text: line.text });
    if (line.dong) row.createSpan({ cls: "yigua-text-dong", text: "动" });
  }
}
