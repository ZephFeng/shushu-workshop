import { Modal, type App } from "obsidian";
import type { GuaSiZhi } from "../core/attrs";

const FIELDS: ReadonlyArray<readonly [key: keyof GuaSiZhi, label: string, placeholder: string]> = [
  ["gongli", "公历", "如 2026-12-08 22:52"],
  ["nongli", "农历", "如 丙午年十月三十日亥时"],
  ["sizhu", "四柱", "如 丙午 庚子 丙辰 己亥"],
  ["xunkong", "旬空", "如 寅卯"],
];

/** 编辑组级四值；全部留空视为清除。 */
export class SiZhiModal extends Modal {
  private readonly inputs = new Map<string, HTMLInputElement>();

  constructor(
    app: App,
    private readonly initial: GuaSiZhi | undefined,
    private readonly onSave: (sizhi: GuaSiZhi | undefined) => void,
  ) {
    super(app);
  }

  override onOpen(): void {
    this.titleEl.setText("四值");
    for (const [key, label, placeholder] of FIELDS) {
      const row = this.contentEl.createDiv({ cls: "yigua-sizhi-row" });
      row.createEl("label", { text: label, attr: { for: `yigua-sizhi-${key}` } });
      const input = row.createEl("input", {
        cls: "yigua-sizhi-input",
        attr: { type: "text", placeholder, id: `yigua-sizhi-${key}` },
      });
      input.value = this.initial?.[key] ?? "";
      this.inputs.set(key, input);
    }
    const footer = this.contentEl.createDiv({ cls: "yigua-sizhi-buttons" });
    const cancel = footer.createEl("button", { text: "取消" });
    cancel.type = "button";
    cancel.addEventListener("click", () => this.close());
    const ok = footer.createEl("button", { text: "保存", cls: "mod-cta" });
    ok.type = "button";
    ok.addEventListener("click", () => {
      const next: Record<string, string> = {};
      for (const [key] of FIELDS) {
        const value = this.inputs.get(key)?.value.trim() ?? "";
        if (value) next[key] = value;
      }
      const has = Object.keys(next).length > 0;
      this.onSave(has ? (next as unknown as GuaSiZhi) : undefined);
      this.close();
    });
  }

  override onClose(): void {
    this.contentEl.empty();
    this.inputs.clear();
  }
}
