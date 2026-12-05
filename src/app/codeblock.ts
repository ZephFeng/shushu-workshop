import {
  MarkdownRenderChild,
  Modal,
  Notice,
  type App,
  type MarkdownPostProcessorContext,
  type Plugin,
} from "obsidian";
import {
  enableLiuyao,
  parseBlockSource,
  serializeBlockSource,
  setBlockNote,
  toggleBlockLine,
  type GuaBlock,
} from "../core/block";
import { renderGua } from "../ui/gua-renderer";
import type { GuaWriteback } from "./writeback";

class LiuyaoConfirmModal extends Modal {
  constructor(app: App, private readonly onConfirm: () => void) {
    super(app);
  }

  override onOpen(): void {
    this.titleEl.setText("开启六爻手工标注？");
    this.contentEl.createEl("p", {
      text: "开启后将在每一爻旁显示空白文本栏，可填写六亲、六神、地支、世应等内容。插件不会自动推算或填写这些信息。",
    });
    const buttons = this.contentEl.createDiv({ cls: "yigua-confirm-buttons" });
    const cancel = buttons.createEl("button", { text: "取消" });
    cancel.type = "button";
    cancel.addEventListener("click", () => this.close());
    const confirm = buttons.createEl("button", { text: "开启标注", cls: "mod-cta" });
    confirm.type = "button";
    confirm.addEventListener("click", () => {
      this.close();
      this.onConfirm();
    });
  }

  override onClose(): void {
    this.contentEl.empty();
  }
}

export function registerGuaCodeBlock(plugin: Plugin, writeback: GuaWriteback): void {
  plugin.registerMarkdownCodeBlockProcessor("yigua", (source, el, context) => {
    const child = new MarkdownRenderChild(el);
    context.addChild(child);
    const parsed = parseBlockSource(source);
    if (!parsed.ok) {
      el.createDiv({ cls: "yigua-error", text: `卦象代码块错误：${parsed.error}` });
      el.createEl("pre", { cls: "yigua-invalid-source", text: source });
      return;
    }

    el.addClass("yigua-codeblock");
    let block: GuaBlock = parsed.block;
    let currentSource = source;
    let selectedGua = false;
    let selectedLine: number | null = null;
    let pending = false;
    let destroyed = false;

    const clearSelection = (): void => {
      if (!selectedGua && selectedLine === null) return;
      selectedGua = false;
      selectedLine = null;
      draw();
    };

    const draw = (): void => {
      if (destroyed) return;
      renderGua(el, {
        block,
        interactive: true,
        selectedGua,
        selectedLine,
        pending,
        onSelectGua: () => {
          if (pending) return;
          selectedGua = true;
          selectedLine = null;
          draw();
        },
        onLineClick: (index) => {
          if (pending) return;
          if (!selectedGua || selectedLine !== index) {
            selectedGua = true;
            selectedLine = index;
            draw();
            return;
          }
          void commit(toggleBlockLine(block, index));
        },
        onNoteChange: (index, text) => {
          if (!pending) void commit(setBlockNote(block, index, text));
        },
        onEnableLiuyao: () => {
          if (pending) return;
          new LiuyaoConfirmModal(plugin.app, () => void commit(enableLiuyao(block))).open();
        },
      });
    };

    const commit = async (nextBlock: GuaBlock): Promise<void> => {
      if (pending || destroyed) return;
      const previousSource = currentSource;
      const nextSource = serializeBlockSource(nextBlock);
      pending = true;
      draw();
      try {
        await writeback.enqueue(context, el, previousSource, nextSource);
        if (destroyed) return;
        block = nextBlock;
        currentSource = nextSource;
        selectedGua = false;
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

    child.register(() => {
      destroyed = true;
    });
    child.registerDomEvent(el.ownerDocument, "pointerdown", (event) => {
      const target = event.target;
      if (selectedGua && target && !el.contains(target as Node)) clearSelection();
    });
    child.registerDomEvent(el.ownerDocument, "keydown", (event) => {
      if (event.key === "Escape" && selectedGua) clearSelection();
    });
    draw();
  });
}
