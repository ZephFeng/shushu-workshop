import { Modal, type App } from "obsidian";
import { kindName, searchGua, suggestGua, type Gua } from "../core/gua";

/** Modal used by the group footer to append a gua without editing the code. */
export class GuaPickerModal extends Modal {
  private input: HTMLInputElement | null = null;
  private list: HTMLElement | null = null;

  constructor(
    app: App,
    private readonly onPick: (gua: Gua) => void,
  ) {
    super(app);
  }

  override onOpen(): void {
    this.titleEl.setText("添加卦象");
    this.contentEl.addClass("yigua-picker");
    this.input = this.contentEl.createEl("input", {
      cls: "yigua-search",
      attr: {
        type: "text",
        placeholder: "输入卦名，如：乾、大有、火天大有",
        "aria-label": "输入卦名",
      },
    });
    this.input.addEventListener("input", () => this.renderCandidates());
    this.list = this.contentEl.createDiv({ cls: "yigua-candidates" });
    this.renderCandidates();
  }

  override onClose(): void {
    this.contentEl.empty();
  }

  private renderCandidates(): void {
    if (!this.list) return;
    const query = this.input?.value.trim() ?? "";
    const exact = searchGua(query);
    const candidates = exact.length > 0 ? exact : suggestGua(query);
    this.list.empty();
    if (candidates.length === 0) {
      this.list.createDiv({ cls: "yigua-preview-empty", text: "输入卦名以搜索。" });
      return;
    }
    for (const gua of candidates) {
      const button = this.list.createEl("button", { cls: "yigua-candidate" });
      button.type = "button";
      const subtitle = gua.kind === "hexagram"
        ? `${kindName(gua.kind)} · ${gua.palace}`
        : `${kindName(gua.kind)} · ${gua.symbol}`;
      button.createEl("span", { cls: "yigua-candidate-name", text: gua.name });
      button.createEl("span", { cls: "yigua-candidate-meta", text: subtitle });
      button.addEventListener("click", () => {
        this.onPick(gua);
        this.close();
      });
    }
  }
}
