import { MarkdownView, Notice, Plugin } from "obsidian";
import { registerGuaCodeBlock } from "./app/codeblock";
import { registerEditorMenu } from "./app/editor-menu";
import { GuaWriteback } from "./app/writeback";
import type { GuaGroup } from "./core/layout";
import { GuaTextView, VIEW_TYPE_GUA_TEXT } from "./ui/GuaTextView";
import { GuaView, VIEW_TYPE_GUA } from "./ui/GuaView";
import {
  DEFAULT_SETTINGS,
  ShushuWorkshopSettingTab,
  type ShushuWorkshopSettings,
} from "./app/settings";

export default class ShushuWorkshopPlugin extends Plugin {
  private writeback!: GuaWriteback;
  private lastMarkdownView: MarkdownView | null = null;
  private guaTextOwner: object | null = null;
  private readonly guaPreviewTextOwner = {};
  override settings: ShushuWorkshopSettings = { ...DEFAULT_SETTINGS };

  override async onload(): Promise<void> {
    Object.assign(this.settings, await this.loadData());
    this.writeback = new GuaWriteback(this.app);
    this.lastMarkdownView = this.app.workspace.getActiveViewOfType(MarkdownView);

    this.registerView(VIEW_TYPE_GUA_TEXT, (leaf) => new GuaTextView(leaf));
    this.registerView(VIEW_TYPE_GUA, (leaf) => new GuaView(
      leaf,
      () => this.getMarkdownTarget(),
      (block) => void this.showGuaText(this.guaPreviewTextOwner, [block], 0),
    ));
    this.registerEvent(this.app.workspace.on("active-leaf-change", (leaf) => {
      if (leaf?.view instanceof MarkdownView) this.lastMarkdownView = leaf.view;
    }));
    registerGuaCodeBlock(this, this.writeback, () => this.settings.cardScale, {
      show: (owner, group, index) => this.showGuaText(owner, group, index),
      update: (owner, group) => this.updateGuaText(owner, group),
      clear: (owner) => this.clearGuaText(owner),
    });
    registerEditorMenu(this);
    this.addSettingTab(new ShushuWorkshopSettingTab(this.app, this));

    this.addRibbonIcon("hexagon", "Shushu Workshop：打开卦象面板", () => {
      void this.activateGuaView();
    });
    this.addCommand({
      id: "open-gua-panel",
      name: "打开卦象面板",
      callback: () => void this.activateGuaView(),
    });
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
    this.app.workspace.trigger("yigua:settings-changed");
  }

  override onunload(): void {
    this.guaTextOwner = null;
    this.app.workspace.detachLeavesOfType(VIEW_TYPE_GUA);
    this.app.workspace.detachLeavesOfType(VIEW_TYPE_GUA_TEXT);
  }

  private getMarkdownTarget(): MarkdownView | null {
    if (this.lastMarkdownView?.file && this.lastMarkdownView.containerEl.isConnected) {
      return this.lastMarkdownView;
    }
    const active = this.app.workspace.getActiveViewOfType(MarkdownView);
    return active?.file ? active : null;
  }

  private getGuaTextView(): GuaTextView | null {
    const view = this.app.workspace.getLeavesOfType(VIEW_TYPE_GUA_TEXT)[0]?.view;
    return view instanceof GuaTextView ? view : null;
  }

  private async showGuaText(owner: object, group: GuaGroup, index: number): Promise<void> {
    let leaf = this.app.workspace.getLeavesOfType(VIEW_TYPE_GUA_TEXT)[0];
    if (!leaf) {
      leaf = this.app.workspace.getRightLeaf(false) ?? undefined;
      if (!leaf) {
        new Notice("无法打开右侧经文面板。");
        return;
      }
      await leaf.setViewState({ type: VIEW_TYPE_GUA_TEXT, active: false });
    }
    this.guaTextOwner = owner;
    if (leaf.view instanceof GuaTextView) leaf.view.setGroup(group, index);
    await this.app.workspace.revealLeaf(leaf);
  }

  private updateGuaText(owner: object, group: GuaGroup): void {
    if (this.guaTextOwner !== owner) return;
    this.getGuaTextView()?.updateGroup(group);
  }

  private clearGuaText(owner: object): void {
    if (this.guaTextOwner !== owner) return;
    this.guaTextOwner = null;
    this.getGuaTextView()?.clear();
  }

  private async activateGuaView(): Promise<void> {
    const existing = this.app.workspace.getLeavesOfType(VIEW_TYPE_GUA)[0];
    if (existing) {
      await this.app.workspace.revealLeaf(existing);
      return;
    }
    const leaf = this.app.workspace.getRightLeaf(false);
    if (!leaf) {
      new Notice("无法打开右侧卦象面板。");
      return;
    }
    await leaf.setViewState({ type: VIEW_TYPE_GUA, active: false });
    await this.app.workspace.revealLeaf(leaf);
  }
}
