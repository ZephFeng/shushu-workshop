import {
  MarkdownRenderChild,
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

export function registerGuaCodeBlock(plugin: Plugin, writeback: GuaWriteback): void {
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
          void commitGroup(removeGroupBlock(blocks, index));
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

    child.register(() => {
      destroyed = true;
    });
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
