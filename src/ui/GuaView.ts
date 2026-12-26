import { ItemView, Notice, type MarkdownView, type WorkspaceLeaf } from "obsidian";
import { createGuaBlock, toYiguaMarkdown, type GuaBlock } from "../core/block";
import { kindName, searchGua, suggestGua, type Gua } from "../core/gua";
import { planBlockInsertion } from "../core/insert";
import type { GuaGroup } from "../core/layout";
import { renderGua } from "./gua-renderer";
import { GuaTextPanel } from "./GuaTextView";

export const VIEW_TYPE_GUA = "shushu-workshop-gua";

export class GuaView extends ItemView {
  private input: HTMLInputElement | null = null;
  private candidatesEl: HTMLElement | null = null;
  private previewEl: HTMLElement | null = null;
  private insertButton: HTMLButtonElement | null = null;
  private textDetails: HTMLDetailsElement | null = null;
  private textPanel: GuaTextPanel | null = null;
  private selected: Gua | null = null;
  private candidates: Gua[] = [];

  constructor(
    leaf: WorkspaceLeaf,
    private readonly getMarkdownTarget: () => MarkdownView | null,
    private readonly onPreviewText: () => void,
    private readonly onViewClose: () => void,
  ) {
    super(leaf);
  }

  override getViewType(): string {
    return VIEW_TYPE_GUA;
  }

  override getDisplayText(): string {
    return "术数工坊";
  }

  override getIcon(): string {
    return "hexagon";
  }

  override async onOpen(): Promise<void> {
    this.contentEl.empty();
    this.contentEl.addClass("yigua-panel");

    const search = this.contentEl.createDiv({ cls: "yigua-workshop-search" });
    search.createEl("p", {
      cls: "yigua-panel-description",
      text: "输入八卦或六十四卦名称，预览后由您决定是否插入。",
    });
    this.input = search.createEl("input", {
      cls: "yigua-search",
      attr: {
        type: "text",
        placeholder: "如：乾、大有、火天大有",
        "aria-label": "输入卦名",
      },
    });
    this.input.addEventListener("input", () => this.updateFromInput());
    this.candidatesEl = search.createDiv({ cls: "yigua-candidates" });
    this.previewEl = search.createDiv({ cls: "yigua-preview" });
    const footer = search.createDiv({ cls: "yigua-panel-footer" });
    this.insertButton = footer.createEl("button", { text: "插入到笔记", cls: "mod-cta" });
    this.insertButton.type = "button";
    this.insertButton.disabled = true;
    this.insertButton.addEventListener("click", () => this.insertIntoMarkdown());

    this.textDetails = this.contentEl.createEl("details", { cls: "yigua-text-disclosure" });
    this.textDetails.createEl("summary", {
      cls: "yigua-text-disclosure-summary",
      text: "经文",
    });
    const textContainer = this.textDetails.createDiv({ cls: "yigua-text-disclosure-content" });
    this.textPanel = new GuaTextPanel(textContainer);

    this.render(false);
  }

  override async onClose(): Promise<void> {
    this.selected = null;
    this.candidates = [];
    this.textPanel?.destroy();
    this.textPanel = null;
    this.input = null;
    this.candidatesEl = null;
    this.previewEl = null;
    this.insertButton = null;
    this.textDetails = null;
    this.contentEl.empty();
    this.onViewClose();
  }

  showTextGroup(group: GuaGroup, index: number): void {
    this.textPanel?.setGroup(group, index);
    if (this.textDetails) {
      this.textDetails.open = true;
      this.textDetails.scrollIntoView({ block: "nearest" });
    }
  }

  updateTextGroup(group: GuaGroup): void {
    this.textPanel?.updateGroup(group);
  }

  clearText(): void {
    this.textPanel?.clear();
  }

  private syncPreviewText(block: GuaBlock | null): void {
    this.onPreviewText();
    if (block) {
      this.textPanel?.setGroup([block], 0);
      if (this.textDetails) this.textDetails.open = true;
    } else {
      this.textPanel?.clear();
      if (this.textDetails) this.textDetails.open = false;
    }
  }

  private updateFromInput(): void {
    const query = this.input?.value ?? "";
    const exact = searchGua(query);
    if (exact.length === 1) {
      this.selected = exact[0] ?? null;
      this.candidates = [];
    } else {
      this.selected = null;
      this.candidates = exact.length > 1 ? exact : suggestGua(query);
    }
    this.render();
  }

  private choose(gua: Gua): void {
    this.selected = gua;
    this.candidates = [];
    if (this.input) this.input.value = gua.name;
    this.render();
  }

  private render(syncText = true): void {
    if (!this.candidatesEl || !this.previewEl || !this.insertButton) return;
    this.candidatesEl.empty();
    for (const candidate of this.candidates) {
      const button = this.candidatesEl.createEl("button", { cls: "yigua-candidate" });
      button.type = "button";
      const subtitle = candidate.kind === "hexagram"
        ? `${kindName(candidate.kind)} · ${candidate.palace}`
        : `${kindName(candidate.kind)} · ${candidate.symbol}`;
      button.createEl("span", { cls: "yigua-candidate-name", text: candidate.name });
      button.createEl("span", { cls: "yigua-candidate-meta", text: subtitle });
      button.addEventListener("click", () => this.choose(candidate));
    }

    this.previewEl.empty();
    let textBlock: GuaBlock | null = null;
    if (this.selected) {
      const block = createGuaBlock(this.selected.lines);
      if (this.selected.kind === "hexagram") textBlock = block;
      const card = this.previewEl.createDiv();
      renderGua(card, { block, interactive: false });
    } else {
      const query = this.input?.value.trim() ?? "";
      const text = query
        ? "请从候选中明确选择一个卦；未选择前不会插入。"
        : "卦象预览将在这里显示。";
      this.previewEl.createDiv({ cls: "yigua-preview-empty", text });
    }
    this.insertButton.disabled = this.selected === null;
    if (syncText) this.syncPreviewText(textBlock);
  }

  private insertIntoMarkdown(): void {
    if (!this.selected) return;
    const target = this.getMarkdownTarget();
    if (!target?.file || !target.containerEl.isConnected) {
      new Notice("请先打开要插入卦象的 Markdown 笔记。");
      return;
    }
    const editor = target.editor;
    const markdown = toYiguaMarkdown(createGuaBlock(this.selected.lines));
    const plan = planBlockInsertion(
      editor.getValue(),
      markdown,
      editor.getCursor("from"),
      editor.somethingSelected(),
    );
    if (!plan.ok) {
      new Notice(plan.error);
      return;
    }
    editor.replaceSelection(plan.text);
    editor.focus();
    new Notice(`已插入：${this.selected.name}`);
  }
}
