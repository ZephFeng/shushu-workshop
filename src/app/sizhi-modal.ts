import { Modal, Notice, type App } from "obsidian";
import type { GuaSiZhi } from "../core/attrs";
import { computeSiZhi } from "../core/sizhi";

const FIELDS: ReadonlyArray<readonly [key: keyof GuaSiZhi, label: string, placeholder: string]> = [
  ["gongli", "公历", "如 2026-12-09 15:49"],
  ["nongli", "农历", "如 丙午年十一月初一日申时"],
  ["sizhu", "四柱", "如 丙午 庚子 丁巳 戊申"],
  ["xunkong", "旬空", "如 寅卯 辰巳 子丑 寅卯"],
];

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function parseGongli(text: string): { date: string; time: string } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})/.exec(text.trim());
  if (!match) return null;
  return { date: `${match[1]}-${match[2]}-${match[3]}`, time: `${match[4]}:${match[5]}` };
}

/** 编辑组级四值；可由公历日期时间自动排盘，字段仍可手工覆盖。全部留空视为清除。 */
export class SiZhiModal extends Modal {
  private readonly inputs = new Map<keyof GuaSiZhi, HTMLInputElement>();
  private dateInput!: HTMLInputElement;
  private timeInput!: HTMLInputElement;

  constructor(
    app: App,
    private readonly initial: GuaSiZhi | undefined,
    private readonly onSave: (sizhi: GuaSiZhi | undefined) => void,
  ) {
    super(app);
  }

  override onOpen(): void {
    this.titleEl.setText("四值");

    const parsed = this.initial?.gongli ? parseGongli(this.initial.gongli) : null;
    const now = new Date();
    const quick = this.contentEl.createDiv({ cls: "yigua-sizhi-quick" });
    quick.createEl("label", { text: "公历" });
    this.dateInput = quick.createEl("input", {
      cls: "yigua-sizhi-date",
      attr: {
        type: "date",
        value: parsed?.date ?? `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
      },
    });
    this.timeInput = quick.createEl("input", {
      cls: "yigua-sizhi-time",
      attr: { type: "time", value: parsed?.time ?? `${pad(now.getHours())}:${pad(now.getMinutes())}` },
    });
    const calc = quick.createEl("button", { text: "排四值" });
    calc.type = "button";
    calc.addEventListener("click", () => this.autoFill());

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

  private autoFill(): void {
    const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(this.dateInput.value.trim());
    const timeMatch = /^(\d{2}):(\d{2})$/.exec(this.timeInput.value.trim());
    if (!dateMatch || !timeMatch) {
      new Notice("请先选择公历日期与时间。");
      return;
    }
    try {
      const result = computeSiZhi({
        year: Number(dateMatch[1]),
        month: Number(dateMatch[2]),
        day: Number(dateMatch[3]),
        hour: Number(timeMatch[1]),
        minute: Number(timeMatch[2]),
      });
      for (const [key] of FIELDS) {
        const input = this.inputs.get(key);
        const value = result[key];
        if (input && value) input.value = value;
      }
    } catch (error) {
      new Notice(error instanceof Error ? error.message : String(error));
    }
  }

  override onClose(): void {
    this.contentEl.empty();
    this.inputs.clear();
  }
}
