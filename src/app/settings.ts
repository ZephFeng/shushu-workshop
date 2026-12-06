import { PluginSettingTab, Setting, type App } from "obsidian";
import {
  DEFAULT_CARD_SCALE,
  MAX_CARD_SCALE,
  MIN_CARD_SCALE,
  normalizeCardScale,
} from "../core/settings";
import type ShushuWorkshopPlugin from "../main";

export interface ShushuWorkshopSettings {
  /** 卦象卡片整体缩放倍数。 */
  cardScale: number;
}

export const DEFAULT_SETTINGS: ShushuWorkshopSettings = {
  cardScale: DEFAULT_CARD_SCALE,
};

export class ShushuWorkshopSettingTab extends PluginSettingTab {
  constructor(app: App, private readonly plugin: ShushuWorkshopPlugin) {
    super(app, plugin);
  }

  override display(): void {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "卦象卡片" });

    const scale = normalizeCardScale(this.plugin.settings.cardScale);
    const valueEl = containerEl.createDiv({ text: `${scale.toFixed(2)}×` });

    new Setting(containerEl)
      .setName("卡片缩放")
      .setDesc("调节卦象卡片的整体大小；调小后可在一排内并排更多卦（如 0.7 左右约一排 8 个）。")
      .addSlider((slider) => {
        slider
          .setLimits(MIN_CARD_SCALE, MAX_CARD_SCALE, 0.05)
          .setValue(scale)
          .setDynamicTooltip()
          .onChange(async (next) => {
            const normalized = normalizeCardScale(next);
            this.plugin.settings.cardScale = normalized;
            valueEl.setText(`${normalized.toFixed(2)}×`);
            await this.plugin.saveSettings();
          });
      });
  }
}
