import {
  MarkdownView,
  TFile,
  type App,
  type MarkdownPostProcessorContext,
} from "obsidian";
import { removeBlockSource, replaceBlockSource } from "../core/block";

export class GuaWriteback {
  private readonly queues = new Map<string, Promise<void>>();

  constructor(private readonly app: App) {}

  enqueue(context: MarkdownPostProcessorContext, element: HTMLElement, expectedSource: string, nextSource: string): Promise<void> {
    const key = context.sourcePath;
    const previous = this.queues.get(key) ?? Promise.resolve();
    const result = previous.catch(() => undefined).then(() => this.replaceNow(context, element, expectedSource, nextSource));
    const settled = result.catch(() => undefined);
    this.queues.set(key, settled);
    void settled.finally(() => {
      if (this.queues.get(key) === settled) this.queues.delete(key);
    });
    return result;
  }

  async remove(context: MarkdownPostProcessorContext, element: HTMLElement, expectedSource: string): Promise<void> {
    const key = context.sourcePath;
    const previous = this.queues.get(key) ?? Promise.resolve();
    const result = previous.catch(() => undefined).then(() => this.removeNow(context, element, expectedSource));
    const settled = result.catch(() => undefined);
    this.queues.set(key, settled);
    void settled.finally(() => {
      if (this.queues.get(key) === settled) this.queues.delete(key);
    });
    return result;
  }

  private async removeNow(
    context: MarkdownPostProcessorContext,
    element: HTMLElement,
    expectedSource: string,
  ): Promise<void> {
    const info = context.getSectionInfo(element);
    if (!info) throw new Error("无法定位卦象代码块，请等待笔记重新渲染后再试。");
    const file = this.app.vault.getAbstractFileByPath(context.sourcePath);
    if (!(file instanceof TFile)) throw new Error(`找不到源笔记：${context.sourcePath}`);
    const hint = { lineStart: info.lineStart, lineEnd: info.lineEnd };

    const markdownViews = this.app.workspace.getLeavesOfType("markdown")
      .map((leaf) => leaf.view)
      .filter((view): view is MarkdownView => view instanceof MarkdownView && view.file?.path === file.path);
    const containingView = markdownViews.find((view) => view.containerEl.contains(element));
    const soleView = markdownViews.length === 1 ? markdownViews[0] : undefined;
    const editorView = containingView ?? soleView;

    if (editorView) {
      const editor = editorView.editor;
      const validated = removeBlockSource(editor.getValue(), hint, expectedSource);
      if (validated.ok) {
        editor.replaceRange(
          "",
          { line: hint.lineStart, ch: 0 },
          { line: hint.lineEnd + 1, ch: 0 },
        );
        return;
      }
      if (editorView.getMode() === "source") throw new Error(validated.error);
    }

    let failure: string | undefined;
    await this.app.vault.process(file, (data) => {
      const result = removeBlockSource(data, hint, expectedSource);
      if (!result.ok) {
        failure = result.error;
        return data;
      }
      return result.text;
    });
    if (failure) throw new Error(failure);
  }

  private async replaceNow(
    context: MarkdownPostProcessorContext,
    element: HTMLElement,
    expectedSource: string,
    nextSource: string,
  ): Promise<void> {
    const info = context.getSectionInfo(element);
    if (!info) throw new Error("无法定位卦象代码块，请等待笔记重新渲染后再试。");
    const file = this.app.vault.getAbstractFileByPath(context.sourcePath);
    if (!(file instanceof TFile)) throw new Error(`找不到源笔记：${context.sourcePath}`);
    const hint = { lineStart: info.lineStart, lineEnd: info.lineEnd };

    const markdownViews = this.app.workspace.getLeavesOfType("markdown")
      .map((leaf) => leaf.view)
      .filter((view): view is MarkdownView => view instanceof MarkdownView && view.file?.path === file.path);
    const containingView = markdownViews.find((view) => view.containerEl.contains(element));
    const soleView = markdownViews.length === 1 ? markdownViews[0] : undefined;
    const editorView = containingView ?? soleView;

    if (editorView) {
      const editor = editorView.editor;
      const validated = replaceBlockSource(editor.getValue(), hint, expectedSource, nextSource);
      if (validated.ok) {
        editor.replaceRange(
          `${nextSource}\n`,
          { line: hint.lineStart + 1, ch: 0 },
          { line: hint.lineEnd, ch: 0 },
        );
        return;
      }
      // A stale hidden reading-mode editor must not overwrite newer file data.
      if (editorView.getMode() === "source") throw new Error(validated.error);
    }

    let failure: string | undefined;
    await this.app.vault.process(file, (data) => {
      const result = replaceBlockSource(data, hint, expectedSource, nextSource);
      if (!result.ok) {
        failure = result.error;
        return data;
      }
      return result.text;
    });
    if (failure) throw new Error(failure);
  }
}
