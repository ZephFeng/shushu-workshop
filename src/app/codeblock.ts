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
  cycleShiYing,
  parseGroupSource,
  serializeGroupSource,
  setBlockLineAttr,
  setBlockNote,
  setGuaMode,
  toggleBlockLine,
  toggleDong,
} from "../core/block";
import type { GuaLineAttr, GuaSiZhi } from "../core/attrs";
import {
  deriveGroupBlock,
  insertGroupBlock,
  removeGroupBlock,
  replaceGroupBlock,
  type GuaGroup,
} from "../core/layout";
import { assembleLiuyao, resolveZhuangGuaContext } from "../core/zhuanggua";
import { renderGuaGroup } from "./layout";
import { GuaPickerModal } from "./picker";
import { SiZhiModal } from "./sizhi-modal";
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

export interface GuaTextHost {
  show(owner: object, group: GuaGroup, index: number): Promise<void>;
  update(owner: object, group: GuaGroup): void;
  clear(owner: object): void;
}

export function registerGuaCodeBlock(
  plugin: Plugin,
  writeback: GuaWriteback,
  getCardScale: (() => number) | undefined,
  textHost: GuaTextHost,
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
    let sizhi: GuaSiZhi | undefined = parsed.sizhi;
    let currentSource = source;
    let selectedBlock: number | null = null;
    let selectedLine: number | null = null;
    let pending = false;
    let destroyed = false;
    const guaTextOwner = {};
    let guaTextLinked = false;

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
        sizhi,
        onEditSiZhi: () => {
          if (pending) return;
          new SiZhiModal(plugin.app, sizhi, (next) => {
            void commitGroup(blocks, next);
          }).open();
        },
        selectedBlock,
        selectedLine,
        pending,
        onSelectBlock: (index) => {
          if (pending) return;
          selectedBlock = index;
          selectedLine = null;
          draw();
        },
        onLineClick: (index, lineIndex, shiftKey) => {
          if (pending) return;
          const target = blocks[index];
          if (!target) return;
          // Shift+点击：切换动爻（仅梅花/六爻）。
          if (shiftKey && (target.mode === "meihua" || target.mode === "liuyao")) {
            void commitGroup(replaceGroupBlock(blocks, index, toggleDong(target, lineIndex)));
            return;
          }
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
            // 新卦跟随同组已有卦的模式（梅花/六爻），保持整组一致；
            // 三爻卦无法开启六爻时回退为普通模式。
            const mode = blocks.find((block) => block.mode)?.mode;
            let block = createGuaBlock(gua.lines);
            if (mode) {
              try {
                block = setGuaMode(block, mode);
              } catch {
                // 保留普通模式
              }
            }
            void commitGroup(insertGroupBlock(blocks, block));
          }).open();
        },
        onLineAttr: (index, lineIndex, patch) => {
          if (pending) return;
          const target = blocks[index];
          if (!target) return;
          try {
            const current = target.lineAttrs?.[lineIndex] ?? {};
            const merged: Record<string, unknown> = { ...current, ...patch };
            for (const key of Object.keys(merged)) {
              if (merged[key] === undefined) delete merged[key];
            }
            const next = setBlockLineAttr(target, lineIndex, merged as GuaLineAttr);
            void commitGroup(replaceGroupBlock(blocks, index, next));
          } catch (error) {
            new Notice(error instanceof Error ? error.message : String(error));
          }
        },
        onShiYing: (index, lineIndex) => {
          if (pending) return;
          const target = blocks[index];
          if (!target) return;
          try {
            const next = cycleShiYing(target, lineIndex);
            void commitGroup(replaceGroupBlock(blocks, index, next));
          } catch (error) {
            new Notice(error instanceof Error ? error.message : String(error));
          }
        },
        mode: blocks.find((block) => block.mode)?.mode,
        onModeChange: (mode) => {
          if (pending) return;
          try {
            const next = blocks.map((block) => setGuaMode(block, mode));
            void commitGroup(next);
          } catch (error) {
            new Notice(error instanceof Error ? error.message : String(error));
            draw();
          }
        },
        onShowText: (index) => {
          const target = blocks[index];
          if (!target) return;
          guaTextLinked = true;
          void textHost.show(guaTextOwner, blocks, index);
        },
        onZhuangGuaBlock: (index) => {
          if (pending) return;
          const target = blocks[index];
          if (!target) return;
          try {
            const context = resolveZhuangGuaContext(blocks, index, sizhi);
            const result = assembleLiuyao(target, context);
            if (result.liuShenSkipped) {
              new Notice("四柱未填写或无法解析日干，已跳过六神；填写四值后再次装卦可补齐。");
            }
            void commitGroup(replaceGroupBlock(blocks, index, result.block));
          } catch (error) {
            new Notice(error instanceof Error ? error.message : String(error));
          }
        },
        onDeriveBlock: (index) => {
          if (pending) return;
          const target = blocks[index];
          if (!target) return;
          try {
            const next = deriveGroupBlock(blocks, index);
            const hasDong = (target.lineAttrs ?? []).some((attr) => attr.dong === true);
            if (target.mode === "meihua" && !hasDong) {
              new Notice("未设动爻，已仅生成互卦。");
            }
            void commitGroup(next);
          } catch (error) {
            new Notice(error instanceof Error ? error.message : String(error));
          }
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

    const commitGroup = async (nextBlocks: GuaGroup, nextSizhi: GuaSiZhi | undefined = sizhi): Promise<void> => {
      if (pending || destroyed) return;
      const previousSource = currentSource;
      const nextSource = serializeGroupSource(nextBlocks, nextSizhi);
      pending = true;
      draw();
      try {
        await writeback.enqueue(context, el, previousSource, nextSource);
        if (destroyed) return;
        blocks = nextBlocks;
        sizhi = nextSizhi;
        currentSource = nextSource;
        selectedBlock = null;
        selectedLine = null;
        if (guaTextLinked) textHost.update(guaTextOwner, blocks);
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
        guaTextLinked = false;
        textHost.clear(guaTextOwner);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        new Notice(`删除失败：${message}`);
      } finally {
        if (!destroyed) pending = false;
      }
    };

    child.register(() => {
      destroyed = true;
      textHost.clear(guaTextOwner);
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
