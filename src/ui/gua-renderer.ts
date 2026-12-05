import type { GuaBlock } from "../core/block";
import { guaFromLines, lineName } from "../core/gua";
import { meihuaYongSide } from "../core/layout";

export interface GuaRenderOptions {
  readonly block: GuaBlock;
  readonly interactive?: boolean;
  readonly selectedGua?: boolean;
  readonly selectedLine?: number | null;
  readonly pending?: boolean;
  readonly onSelectGua?: () => void;
  readonly onLineClick?: (index: number) => void;
  readonly onNoteChange?: (index: number, text: string) => void;
  readonly onOpenPanel?: () => void;
  readonly onRemove?: () => void;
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

function appendLineButton(
  parent: HTMLElement,
  options: GuaRenderOptions,
  index: number,
  yang: boolean,
): void {
  const selected = options.selectedLine === index;
  const line = appendEl(parent, "button", `yigua-line yigua-line-button ${yang ? "is-yang" : "is-yin"}`);
  line.type = "button";
  line.disabled = options.pending === true;
  line.classList.toggle("is-line-selected", selected);
  line.setAttribute("aria-pressed", String(selected));
  const action = selected ? `已选中，再次点击变为${yang ? "阴爻" : "阳爻"}` : "点击选中";
  line.setAttribute("aria-label", `${lineName(index, options.block.lines.length)}，${yang ? "阳爻" : "阴爻"}，${action}`);
  if (options.block.lineAttrs?.[index]?.dong) line.classList.add("is-dong");
  appendLineGraphic(line, yang);
  line.addEventListener("click", () => options.onLineClick?.(index));
}

function appendNoteInput(
  parent: HTMLElement,
  options: GuaRenderOptions,
  index: number,
): void {
  const original = options.block.notes[index] ?? "";
  const input = appendEl(parent, "input", "yigua-note-input");
  input.type = "text";
  input.value = original;
  input.disabled = options.pending === true;
  input.autocomplete = "off";
  input.spellcheck = false;
  input.setAttribute("aria-label", `${lineName(index, options.block.lines.length)}六爻手工标注`);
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

function renderPlainRow(parent: HTMLElement, options: GuaRenderOptions, index: number): void {
  const { block } = options;
  const yang = block.lines[index] === "1";
  const row = appendEl(parent, "div", "yigua-yao-row");
  if (options.interactive && options.onLineClick) {
    appendLineButton(row, options, index, yang);
  } else {
    const line = appendEl(row, "div", `yigua-line ${yang ? "is-yang" : "is-yin"}`);
    line.setAttribute("aria-label", `${lineName(index, block.lines.length)}，${yang ? "阳爻" : "阴爻"}`);
    appendLineGraphic(line, yang);
  }
  if (block.mode === "liuyao" && options.interactive) {
    appendNoteInput(row, options, index);
  }
}

function renderPlainBody(container: HTMLElement, options: GuaRenderOptions): void {
  const { block } = options;
  const body = appendEl(container, "div", "yigua-gua-body");
  if (block.mode === "liuyao") body.classList.add("has-notes");
  for (let index = block.lines.length - 1; index >= 0; index -= 1) {
    renderPlainRow(body, options, index);
  }
}

function renderMeihuaBody(container: HTMLElement, options: GuaRenderOptions): void {
  const { block } = options;
  if (block.lines.length !== 6) {
    renderPlainBody(container, options);
    return;
  }
  const yongSide = meihuaYongSide(block);
  const sides = appendEl(container, "div", "yigua-sides");

  const upper = appendEl(sides, "div", "yigua-side is-upper");
  appendEl(
    upper,
    "span",
    "yigua-side-label",
    yongSide === "upper" ? "用卦" : yongSide === "lower" ? "体卦" : "",
  );
  const upperLines = appendEl(upper, "div", "yigua-side-lines");
  for (let index = 5; index >= 3; index -= 1) renderPlainRow(upperLines, options, index);

  const lower = appendEl(sides, "div", "yigua-side is-lower");
  appendEl(
    lower,
    "span",
    "yigua-side-label",
    yongSide === "lower" ? "用卦" : yongSide === "upper" ? "体卦" : "",
  );
  const lowerLines = appendEl(lower, "div", "yigua-side-lines");
  for (let index = 2; index >= 0; index -= 1) renderPlainRow(lowerLines, options, index);
}

function renderLiuyaoBody(container: HTMLElement, options: GuaRenderOptions): void {
  const { block } = options;
  const head = appendEl(container, "div", "yigua-ly-head");
  for (const title of ["六神", "六亲", "世应", "", "标注"]) {
    appendEl(head, "span", "yigua-ly-th", title);
  }
  const body = appendEl(container, "div", "yigua-ly-body");
  for (let index = block.lines.length - 1; index >= 0; index -= 1) {
    const yang = block.lines[index] === "1";
    const attr = block.lineAttrs?.[index];
    const row = appendEl(body, "div", "yigua-ly-row");
    appendEl(row, "span", "yigua-ly-liushen", attr?.liushen ?? "");
    appendEl(row, "span", "yigua-ly-liuqin", attr?.liuqin ?? "");
    const shiYing = block.meta?.shi === index ? "世" : block.meta?.ying === index ? "应" : "";
    appendEl(row, "span", "yigua-ly-shiying", shiYing);
    if (options.interactive && options.onLineClick) {
      appendLineButton(row, options, index, yang);
    } else {
      const line = appendEl(row, "div", `yigua-line ${yang ? "is-yang" : "is-yin"}`);
      line.setAttribute("aria-label", `${lineName(index, block.lines.length)}，${yang ? "阳爻" : "阴爻"}`);
      appendLineGraphic(line, yang);
    }
    if (options.interactive) appendNoteInput(row, options, index);
  }
}

function renderFooter(container: HTMLElement, options: GuaRenderOptions): void {
  if (!options.interactive) return;
  const footer = appendEl(container, "div", "yigua-gua-footer");
  if (options.onOpenPanel) {
    const panel = appendEl(footer, "button", "yigua-action-button", "属性");
    panel.type = "button";
    panel.disabled = options.pending === true;
    panel.addEventListener("click", options.onOpenPanel);
  }
  if (options.onRemove) {
    const remove = appendEl(footer, "button", "yigua-action-button is-danger", "删除");
    remove.type = "button";
    remove.disabled = options.pending === true;
    remove.addEventListener("click", options.onRemove);
  }
}

export function renderGua(container: HTMLElement, options: GuaRenderOptions): void {
  const { block } = options;
  const gua = guaFromLines(block.lines);
  container.replaceChildren();
  container.classList.add("yigua-gua-card");
  container.classList.toggle("mode-liuyao", block.mode === "liuyao");
  container.classList.toggle("mode-meihua", block.mode === "meihua");
  container.classList.toggle("is-selected", options.selectedGua === true);
  container.classList.toggle("is-pending", options.pending === true);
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

  if (block.mode === "liuyao") {
    renderLiuyaoBody(container, options);
  } else if (block.mode === "meihua") {
    renderMeihuaBody(container, options);
  } else {
    renderPlainBody(container, options);
  }

  renderFooter(container, options);

  if (block.label) {
    appendEl(container, "div", "yigua-gua-label", block.label);
  }
}
