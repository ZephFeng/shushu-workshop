import { MarkdownView, Notice, Plugin } from "obsidian";
import { registerGuaCodeBlock } from "./app/codeblock";
import { registerEditorMenu } from "./app/editor-menu";
import { GuaWriteback } from "./app/writeback";
import type { GuaGroup } from "./core/layout";
import { LEGACY_VIEW_TYPE_GUA_TEXT } from "./ui/GuaTextView";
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
  private guaTextRequest = 0;
  private guaViewActivation: Promise<GuaView | null> | null = null;
  private readonly guaPreviewTextOwner = {};
  override settings: ShushuWorkshopSettings = { ...DEFAULT_SETTINGS };

  override async onload(): Promise<void> {
    Object.assign(this.settings, await this.loadData());
    this.writeback = new GuaWriteback(this.app);
    this.lastMarkdownView = this.app.workspace.getActiveViewOfType(MarkdownView);

    this.registerView(VIEW_TYPE_GUA, (leaf) => new GuaView(
      leaf,
      () => this.getMarkdownTarget(),
      () => this.handlePreviewText(),
      () => this.handleGuaViewClose(),
    ));
    this.app.workspace.onLayoutReady(() => {
      this.app.workspace.detachLeavesOfType(LEGACY_VIEW_TYPE_GUA_TEXT);
    });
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

    this.addRibbonIcon("hexagon", "Shushu Workshop：打开术数工坊面板", () => {
      void this.activateGuaView();
    });
    this.addCommand({
      id: "open-gua-panel",
      name: "打开术数工坊面板",
      callback: () => void this.activateGuaView(),
    });
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
    this.app.workspace.trigger("yigua:settings-changed");
  }

  override onunload(): void {
    this.guaTextRequest += 1;
    this.guaTextOwner = null;
    this.app.workspace.detachLeavesOfType(VIEW_TYPE_GUA);
    this.app.workspace.detachLeavesOfType(LEGACY_VIEW_TYPE_GUA_TEXT);
  }

  private getMarkdownTarget(): MarkdownView | null {
    if (this.lastMarkdownView?.file && this.lastMarkdownView.containerEl.isConnected) {
      return this.lastMarkdownView;
    }
    const active = this.app.workspace.getActiveViewOfType(MarkdownView);
    return active?.file ? active : null;
  }

  private getGuaView(): GuaView | null {
    const view = this.app.workspace.getLeavesOfType(VIEW_TYPE_GUA)[0]?.view;
    return view instanceof GuaView ? view : null;
  }

  private handlePreviewText(): void {
    this.guaTextRequest += 1;
    this.guaTextOwner = this.guaPreviewTextOwner;
  }

  private handleGuaViewClose(): void {
    this.guaTextRequest += 1;
    this.guaTextOwner = null;
  }

  private async showGuaText(owner: object, group: GuaGroup, index: number): Promise<void> {
    const request = ++this.guaTextRequest;
    const view = await this.activateGuaView();
    if (!view || request !== this.guaTextRequest) return;
    this.guaTextOwner = owner;
    view.showTextGroup(group, index);
  }

  private updateGuaText(owner: object, group: GuaGroup): void {
    if (this.guaTextOwner !== owner) return;
    this.getGuaView()?.updateTextGroup(group);
  }

  private clearGuaText(owner: object): void {
    if (this.guaTextOwner !== owner) return;
    this.guaTextRequest += 1;
    this.guaTextOwner = null;
    this.getGuaView()?.clearText();
  }

  private async activateGuaView(): Promise<GuaView | null> {
    if (this.guaViewActivation) return this.guaViewActivation;

    const existing = this.app.workspace.getLeavesOfType(VIEW_TYPE_GUA)[0];
    if (existing) {
      await this.app.workspace.revealLeaf(existing);
      if (existing.view instanceof GuaView) return existing.view;
      new Notice("无法打开术数工坊面板。");
      return null;
    }

    this.guaViewActivation = this.createGuaView();
    try {
      return await this.guaViewActivation;
    } finally {
      this.guaViewActivation = null;
    }
  }

  private async createGuaView(): Promise<GuaView | null> {
    const leaf = this.app.workspace.getRightLeaf(false);
    if (!leaf) {
      new Notice("无法打开术数工坊面板。");
      return null;
    }
    await leaf.setViewState({ type: VIEW_TYPE_GUA, active: false });
    await this.app.workspace.revealLeaf(leaf);
    if (leaf.view instanceof GuaView) return leaf.view;
    new Notice("无法打开术数工坊面板。");
    return null;
  }
}
