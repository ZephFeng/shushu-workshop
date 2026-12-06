import { Modal, Notice, type App } from "obsidian";
import {
  LIU_QIN,
  LIU_SHEN,
  type GuaLineAttr,
} from "../core/attrs";
import {
  setBlockLineAttr,
  setBlockMeta,
  setGuaMode,
  type GuaBlock,
  type GuaMode,
} from "../core/block";
import { lineName } from "../core/gua";

const MODES: ReadonlyArray<readonly [GuaMode | undefined, string]> = [
  [undefined, "普通"],
  ["liuyao", "六爻"],
  ["meihua", "梅花"],
];

function createSelect(
  parent: HTMLElement,
  options: readonly string[],
  value: string | undefined,
): HTMLSelectElement {
  const select = parent.createEl("select", { cls: "yigua-panel-select" });
  const none = select.createEl("option", { value: "", text: "无" });
  none.selected = value === undefined;
  for (const option of options) {
    const element = select.createEl("option", { value: option, text: option });
    if (value === option) element.selected = true;
  }
  return select;
}

function createLineSelect(
  parent: HTMLElement,
  label: string,
  lineCount: number,
  value: number | undefined,
): HTMLSelectElement {
  const select = parent.createEl("select", { cls: "yigua-panel-select" });
  const none = select.createEl("option", { value: "", text: `${label}·无` });
  none.selected = value === undefined;
  for (let index = 0; index < lineCount; index += 1) {
    const element = select.createEl("option", {
      value: String(index),
      text: `${label}·${lineName(index, lineCount)}`,
    });
    if (value === index) element.selected = true;
  }
  return select;
}

/** Visual editor whose fields follow the gua mode. */
export class GuaPanelModal extends Modal {
  private body!: HTMLElement;
  private draft: GuaBlock;

  constructor(
    app: App,
    block: GuaBlock,
    private readonly onApply: (next: GuaBlock) => void,
  ) {
    super(app);
    this.draft = block;
  }

  override onOpen(): void {
    this.titleEl.setText("卦象属性");
    this.contentEl.addClass("yigua-panel-modal");
    this.body = this.contentEl.createDiv({ cls: "yigua-panel-body" });
    this.renderBody();

    const footer = this.contentEl.createDiv({ cls: "yigua-confirm-buttons" });
    const cancel = footer.createEl("button", { text: "取消" });
    cancel.type = "button";
    cancel.addEventListener("click", () => this.close());
    const apply = footer.createEl("button", { text: "应用", cls: "mod-cta" });
    apply.type = "button";
    apply.addEventListener("click", () => {
      this.onApply(this.draft);
      this.close();
    });
  }

  override onClose(): void {
    this.contentEl.empty();
  }

  private updateMeta(patch: Record<string, unknown>): void {
    const current = (this.draft.meta ?? {}) as Record<string, unknown>;
    const merged: Record<string, unknown> = { ...current, ...patch };
    for (const key of Object.keys(merged)) {
      if (merged[key] === undefined) delete merged[key];
    }
    try {
      this.draft = setBlockMeta(this.draft, merged);
    } catch (error) {
      new Notice(error instanceof Error ? error.message : String(error));
    }
  }

  private updateLineAttr(index: number, patch: Record<string, unknown>): void {
    const current = (this.draft.lineAttrs?.[index] ?? {}) as Record<string, unknown>;
    const merged: Record<string, unknown> = { ...current, ...patch };
    for (const key of Object.keys(merged)) {
      if (merged[key] === undefined) delete merged[key];
    }
    try {
      this.draft = setBlockLineAttr(this.draft, index, merged as GuaLineAttr);
    } catch (error) {
      new Notice(error instanceof Error ? error.message : String(error));
    }
  }

  private setMeihuaDong(index: number): void {
    const lineAttrs = Array.from({ length: this.draft.lines.length }, (_, lineIndex) => {
      const current = (this.draft.lineAttrs?.[lineIndex] ?? {}) as Record<string, unknown>;
      const next: Record<string, unknown> = { ...current };
      if (lineIndex === index) next.dong = true;
      else delete next.dong;
      return next as GuaLineAttr;
    });
    this.draft = { ...this.draft, lineAttrs, notes: [...this.draft.notes] };
  }

  private renderLabelRow(): void {
    const labelRow = this.body.createDiv({ cls: "yigua-panel-row" });
    labelRow.createSpan({ text: "说明" });
    const labelInput = labelRow.createEl("input", { cls: "yigua-panel-input" });
    labelInput.type = "text";
    labelInput.value = this.draft.label ?? "";
    labelInput.addEventListener("change", () => {
      const value = labelInput.value.trim();
      const next: Record<string, unknown> = { ...this.draft };
      if (value) next.label = value;
      else delete next.label;
      this.draft = next as unknown as GuaBlock;
    });
  }

  private renderLiuyaoFields(): void {
    const lineCount = this.draft.lines.length;
    const shiYingRow = this.body.createDiv({ cls: "yigua-panel-row" });
    shiYingRow.createSpan({ text: "世应" });
    const shi = createLineSelect(shiYingRow, "世", lineCount, this.draft.meta?.shi);
    shi.addEventListener("change", () => {
      this.updateMeta({ shi: shi.value === "" ? undefined : Number(shi.value) });
    });
    const ying = createLineSelect(shiYingRow, "应", lineCount, this.draft.meta?.ying);
    ying.addEventListener("change", () => {
      this.updateMeta({ ying: ying.value === "" ? undefined : Number(ying.value) });
    });

    const head = this.body.createDiv({ cls: "yigua-panel-line yigua-panel-line-head" });
    head.createSpan({ cls: "yigua-panel-line-name" });
    head.createSpan({ text: "六亲" });
    head.createSpan({ text: "纳甲" });
    head.createSpan({ text: "六神" });
    head.createSpan({ text: "动" });

    for (let index = lineCount - 1; index >= 0; index -= 1) {
      const attr = this.draft.lineAttrs?.[index];
      const row = this.body.createDiv({ cls: "yigua-panel-line" });
      row.createSpan({ cls: "yigua-panel-line-name", text: lineName(index, lineCount) });
      const liuqin = createSelect(row, LIU_QIN, attr?.liuqin);
      liuqin.addEventListener("change", () => {
        this.updateLineAttr(index, { liuqin: liuqin.value || undefined });
      });
      const nayin = row.createEl("input", { cls: "yigua-panel-nayin" });
      nayin.type = "text";
      nayin.value = attr?.nayin ?? "";
      nayin.placeholder = "甲子水";
      nayin.addEventListener("change", () => {
        this.updateLineAttr(index, { nayin: nayin.value.trim() || undefined });
      });
      const liushen = createSelect(row, LIU_SHEN, attr?.liushen);
      liushen.addEventListener("change", () => {
        this.updateLineAttr(index, { liushen: liushen.value || undefined });
      });
      const dongLabel = row.createEl("label", { cls: "yigua-panel-check", text: "动" });
      const dong = dongLabel.createEl("input", { type: "checkbox" });
      dong.checked = attr?.dong === true;
      dong.addEventListener("change", () => {
        this.updateLineAttr(index, { dong: dong.checked ? true : undefined });
      });
    }
  }

  private renderMeihuaFields(): void {
    const row = this.body.createDiv({ cls: "yigua-panel-row" });
    row.createSpan({ text: "动爻" });
    const group = row.createDiv({ cls: "yigua-panel-buttons" });
    for (let index = this.draft.lines.length - 1; index >= 0; index -= 1) {
      const label = group.createEl("label", {
        cls: "yigua-panel-check",
        text: lineName(index, this.draft.lines.length),
      });
      const radio = label.createEl("input", {
        type: "radio",
        attr: { name: "yigua-meihua-dong" },
      });
      radio.checked = this.draft.lineAttrs?.[index]?.dong === true;
      radio.addEventListener("change", () => this.setMeihuaDong(index));
    }
  }

  private renderBody(): void {
    this.body.empty();
    const draft = this.draft;

    const modeRow = this.body.createDiv({ cls: "yigua-panel-row" });
    modeRow.createSpan({ text: "模式" });
    const modeButtons = modeRow.createDiv({ cls: "yigua-panel-buttons" });
    for (const [mode, text] of MODES) {
      const button = modeButtons.createEl("button", { text, cls: "yigua-action-button" });
      button.type = "button";
      button.classList.toggle("is-active", (draft.mode ?? undefined) === mode);
      button.addEventListener("click", () => {
        try {
          this.draft = setGuaMode(this.draft, mode);
          this.renderBody();
        } catch (error) {
          new Notice(error instanceof Error ? error.message : String(error));
        }
      });
    }

    this.renderLabelRow();
    if (draft.mode === "liuyao") this.renderLiuyaoFields();
    else if (draft.mode === "meihua") this.renderMeihuaFields();
  }
}
