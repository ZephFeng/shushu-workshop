import type { GuaBlock } from "../core/block";
import { guaFromLines, lineName } from "../core/gua";

export interface GuaRenderOptions {
  readonly block: GuaBlock;
  readonly interactive?: boolean;
  readonly selectedGua?: boolean;
  readonly selectedLine?: number | null;
  readonly pending?: boolean;
  readonly onSelectGua?: () => void;
  readonly onLineClick?: (index: number) => void;
  readonly onNoteChange?: (index: number, text: string) => void;
  readonly onEnableLiuyao?: () => void;
}

function appendEl<K extends keyof HTMLElementTagNameMap>(
  parent: HTMLElement,
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const element = parent.ownerDocument.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  parent.append(element);
  return element;
}

function appendLineGraphic(parent: HTMLElement, yang: boolean): void {
  if (yang) {
    appendEl(parent, "span", "yigua-segment yigua-segment-yang");
    return;
  }
  appendEl(parent, "span", "yigua-segment yigua-segment-yin");
  appendEl(parent, "span", "yigua-segment yigua-segment-yin");
}

export function renderGua(container: HTMLElement, options: GuaRenderOptions): void {
  const { block } = options;
  const gua = guaFromLines(block.lines);
  container.replaceChildren();
  container.classList.add("yigua-gua-card");
  container.classList.toggle("is-selected", options.selectedGua === true);
  container.classList.toggle("is-pending", options.pending === true);
  container.classList.toggle("has-notes", block.mode === "liuyao");
  container.setAttribute("aria-busy", String(options.pending === true));
  if (!gua) {
    appendEl(container, "div", "yigua-error", "无法识别此卦的爻数据。");
    return;
  }

  const header = appendEl(container, "div", "yigua-gua-header");
  if (options.interactive && options.onSelectGua) {
    const title = appendEl(header, "button", "yigua-gua-title yigua-title-button", gua.name);
    title.type = "button";
    title.disabled = options.pending === true;
    title.setAttribute("aria-label", `${gua.name}，点击选中此卦`);
    title.addEventListener("click", options.onSelectGua);
  } else {
    appendEl(header, "div", "yigua-gua-title", gua.name);
  }
  if (gua.kind === "trigram") appendEl(header, "span", "yigua-gua-symbol", gua.symbol);
  if (gua.kind === "hexagram") appendEl(header, "span", "yigua-gua-palace", gua.palace);
  if (block.mode === "liuyao") appendEl(header, "span", "yigua-mode-badge", "六爻·手工");

  if (gua.kind === "hexagram") {
    appendEl(
      container,
      "div",
      "yigua-trigram-meta",
      `上卦 ${gua.upper.name} ${gua.upper.symbol} · 下卦 ${gua.lower.name} ${gua.lower.symbol}`,
    );
  }

  const body = appendEl(container, "div", "yigua-gua-body");
  if (block.mode === "liuyao") body.classList.add("has-notes");
  for (let index = block.lines.length - 1; index >= 0; index -= 1) {
    const yang = block.lines[index] === "1";
    const label = lineName(index, block.lines.length);
    const row = appendEl(body, "div", "yigua-yao-row");
    appendEl(row, "span", "yigua-yao-label", label);

    if (options.interactive && options.onLineClick) {
      const selected = options.selectedLine === index;
      const line = appendEl(row, "button", `yigua-line yigua-line-button ${yang ? "is-yang" : "is-yin"}`);
      line.type = "button";
      line.disabled = options.pending === true;
      line.classList.toggle("is-line-selected", selected);
      line.setAttribute("aria-pressed", String(selected));
      const action = selected
        ? `已选中，再次点击变为${yang ? "阴爻" : "阳爻"}`
        : "点击选中";
      line.setAttribute("aria-label", `${label}，${yang ? "阳爻" : "阴爻"}，${action}`);
      line.title = `${label} · ${action}`;
      appendLineGraphic(line, yang);
      line.addEventListener("click", () => options.onLineClick?.(index));
    } else {
      const line = appendEl(row, "div", `yigua-line ${yang ? "is-yang" : "is-yin"}`);
      line.setAttribute("aria-label", `${label}，${yang ? "阳爻" : "阴爻"}`);
      appendLineGraphic(line, yang);
    }

    if (block.mode === "liuyao" && options.interactive) {
      const original = block.notes[index] ?? "";
      const input = appendEl(row, "input", "yigua-note-input");
      input.type = "text";
      input.value = original;
      input.disabled = options.pending === true;
      input.autocomplete = "off";
      input.spellcheck = false;
      input.setAttribute("aria-label", `${label}六爻手工标注`);
      input.addEventListener("change", () => {
        if (input.value !== original) options.onNoteChange?.(index, input.value);
      });
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          input.blur();
        } else if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          input.value = original;
          input.blur();
        }
      });
    }
  }

  const selectedLine = options.selectedLine;
  if (options.selectedGua && selectedLine !== null && selectedLine !== undefined) {
    const yang = block.lines[selectedLine] === "1";
    appendEl(
      container,
      "div",
      "yigua-selection-hint",
      `已选中：${gua.name} · ${lineName(selectedLine, block.lines.length)}（${yang ? "阳爻" : "阴爻"}），再次点击将变为${yang ? "阴爻" : "阳爻"}。`,
    );
  } else if (options.selectedGua) {
    appendEl(container, "div", "yigua-selection-hint", `已选中：${gua.name}。点击某一爻将其选中。`);
  }

  if (
    options.interactive
    && gua.kind === "hexagram"
    && block.mode !== "liuyao"
    && options.onEnableLiuyao
  ) {
    const footer = appendEl(container, "div", "yigua-gua-footer");
    const enable = appendEl(footer, "button", "yigua-enable-liuyao", "添加六爻标注");
    enable.type = "button";
    enable.disabled = options.pending === true;
    enable.addEventListener("click", options.onEnableLiuyao);
  }
}
