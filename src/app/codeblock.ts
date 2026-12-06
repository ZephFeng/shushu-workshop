import {
  type App,
  type Events,
  MarkdownRenderChild,
  Modal,
  Notice,
  type MarkdownPostProcessorContext,
  type Plugin,
} from "obsidian";
import {
  createGuaBlock,
  parseGroupSource,
  serializeGroupSource,
  setBlockNote,
  toggleBlockLine,
} from "../core/block";
import {
  insertGroupBlock,
  removeGroupBlock,
  replaceGroupBlock,
  type GuaGroup,
} from "../core/layout";
import { renderGuaGroup } from "./layout";
import { GuaPanelModal } from "./panel";
import { GuaPickerModal } from "./picker";
import type { GuaWriteback } from "./writeback";

class ConfirmDeleteModal extends Modal {
  constructor(app: App, private readonly onConfirm: () => void) {
    super(app);
  }

  override onOpen(): void {
    this.titleEl.setText("删除卦象");
    this.contentEl.createEl("p", { text: "这是组内最后一个卦，删除后将移除整个卦象代码块。是否继续？" });
    const footer = this.contentEl.createDiv({ cls: "yigua-confirm-buttons" });
    const cancel = footer.createEl("button", { text: "取消" });
    cancel.type = "button";
    cancel.addEventListener("click", () => this.close());
    const ok = footer.createEl("button", { text: "删除", cls: "mod-warning" });
    ok.type = "button";
    ok.addEventListener("click", () => {
      this.onConfirm();
      this.close();
    });
  }

  override onClose(): void {
    this.contentEl.empty();
  }
}

export function registerGuaCodeBlock(
  plugin: Plugin,
  writeback: GuaWriteback,
  getCardScale?: () => number,
): void {
  plugin.registerMarkdownCodeBlockProcessor("yigua", (source, el, context) => {
    const child = new MarkdownRenderChild(el);
    context.addChild(child);
    const parsed = parseGroupSource(source);
    if (!parsed.ok) {
      el.createDiv({ cls: "yigua-error", text: `卦象代码块错误：${parsed.error}` });
      el.createEl("pre", { cls: "yigua-invalid-source", text: source });
      return;
    }

    let blocks: GuaGroup = parsed.blocks;
    let currentSource = source;
    let selectedBlock: number | null = null;
    let selectedLine: number | null = null;
    let pending = false;
    let destroyed = false;

    const clearSelection = (): void => {
      if (selectedBlock === null && selectedLine === null) return;
      selectedBlock = null;
      selectedLine = null;
      draw();
    };

    const draw = (): void => {
      if (destroyed) return;
      renderGuaGroup(el, blocks, {
        interactive: true,
        cardScale: getCardScale?.(),
        selectedBlock,
        selectedLine,
        pending,
        onSelectBlock: (index) => {
          if (pending) return;
          selectedBlock = index;
          selectedLine = null;
          draw();
        },
        onLineClick: (index, lineIndex) => {
          if (pending) return;
          const target = blocks[index];
          if (!target) return;
          if (selectedBlock !== index || selectedLine !== lineIndex) {
            selectedBlock = index;
            selectedLine = lineIndex;
            draw();
            return;
          }
          void commitGroup(replaceGroupBlock(blocks, index, toggleBlockLine(target, lineIndex)));
        },
        onNoteChange: (index, lineIndex, text) => {
          const target = blocks[index];
          if (target && !pending) {
            void commitGroup(replaceGroupBlock(blocks, index, setBlockNote(target, lineIndex, text)));
          }
        },
        onAddBlock: () => {
          if (pending) return;
          new GuaPickerModal(plugin.app, (gua) => {
            void commitGroup(insertGroupBlock(blocks, createGuaBlock(gua.lines)));
          }).open();
        },
        onOpenPanel: (index) => {
          if (pending) return;
          const target = blocks[index];
          if (!target) return;
          new GuaPanelModal(plugin.app, target, (next) => {
            void commitGroup(replaceGroupBlock(blocks, index, next));
          }).open();
        },
        onRemoveBlock: (index) => {
          if (pending) return;
          if (blocks.length <= 1) {
            new ConfirmDeleteModal(plugin.app, () => {
              void removeWholeBlock();
            }).open();
            return;
          }
          try {
            void commitGroup(removeGroupBlock(blocks, index));
          } catch (error) {
            new Notice(error instanceof Error ? error.message : String(error));
          }
        },
      });
    };

    const commitGroup = async (nextBlocks: GuaGroup): Promise<void> => {
      if (pending || destroyed) return;
      const previousSource = currentSource;
      const nextSource = serializeGroupSource(nextBlocks);
      pending = true;
      draw();
      try {
        await writeback.enqueue(context, el, previousSource, nextSource);
        if (destroyed) return;
        blocks = nextBlocks;
        currentSource = nextSource;
        selectedBlock = null;
        selectedLine = null;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        new Notice(`卦象写回失败：${message}`);
      } finally {
        if (!destroyed) {
          pending = false;
          draw();
        }
      }
    };

    const removeWholeBlock = async (): Promise<void> => {
      if (pending || destroyed) return;
      pending = true;
      try {
        await writeback.remove(context, el, currentSource);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        new Notice(`删除失败：${message}`);
      } finally {
        if (!destroyed) pending = false;
      }
    };

    child.register(() => {
      destroyed = true;
    });
    child.registerEvent(
      (plugin.app.workspace as unknown as Events).on("yigua:settings-changed", () => draw()),
    );
    child.registerDomEvent(el.ownerDocument, "pointerdown", (event) => {
      const target = event.target;
      if (selectedBlock !== null && target && !el.contains(target as Node)) clearSelection();
    });
    child.registerDomEvent(el.ownerDocument, "keydown", (event) => {
      if (event.key === "Escape" && selectedBlock !== null) clearSelection();
    });
    draw();
  });
}
