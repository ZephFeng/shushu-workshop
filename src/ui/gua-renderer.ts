import { Menu } from "obsidian";
import type { GuaBlock } from "../core/block";
import { formatLiuqinNayin, LIU_QIN, LIU_SHEN, type LineAttrPatch } from "../core/attrs";
import { guaFromLines, guaXing, type Wuxing } from "../core/gua";
import { isDerivedLabel, meihuaYongSide } from "../core/layout";

export interface GuaRenderOptions {
  readonly block: GuaBlock;
  readonly interactive?: boolean;
  readonly selectedGua?: boolean;
  readonly selectedLine?: number | null;
  readonly pending?: boolean;
  readonly onSelectGua?: () => void;
  readonly onLineClick?: (index: number, shiftKey?: boolean) => void;
  readonly onNoteChange?: (index: number, text: string) => void;
  readonly onLineAttr?: (lineIndex: number, patch: LineAttrPatch) => void;
  readonly onShiYing?: (lineIndex: number) => void;
  readonly onShowText?: () => void;
  readonly onZhuangGua?: () => void;
  readonly onDerive?: () => void;
  readonly onRemove?: () => void;
}

/** 伏藏只论本卦：变卦/互卦卡片不生成伏列（列宽由 CSS hide-fucang 回落）。 */
function hideFucang(block: GuaBlock): boolean {
  return block.label === "变卦" || block.label === "互卦";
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

/** 纯文本选择器：卡片上只显示文本（如「青龙」），点击弹出 Obsidian 悬浮菜单选择，含「清空」。 */
function appendTextPicker(
  parent: HTMLElement,
  values: readonly string[],
  current: string | undefined,
  onPick: (value: string | undefined) => void,
): void {
  const btn = appendEl(parent, "button", `yigua-ly-picker${current ? "" : " is-empty"}`, current ?? "");
  btn.type = "button";
  btn.addEventListener("click", (event) => {
    const menu = new Menu();
    for (const value of values) {
      menu.addItem((item) => item.setTitle(value).onClick(() => onPick(value)));
    }
    menu.addSeparator();
    menu.addItem((item) => item.setTitle("清空").onClick(() => onPick(undefined)));
    menu.showAtMouseEvent(event);
  });
}

function appendLineButton(
  parent: HTMLElement,
  options: GuaRenderOptions,
  index: number,
  yang: boolean,
  wuxing?: Wuxing,
): void {
  const selected = options.selectedLine === index;
  const line = appendEl(parent, "button", `yigua-line yigua-line-button ${yang ? "is-yang" : "is-yin"}${wuxing ? ` wuxing-${wuxing}` : ""}`);
  line.type = "button";
  line.disabled = options.pending === true;
  line.classList.toggle("is-line-selected", selected);
  line.setAttribute("aria-pressed", String(selected));
  if (options.block.lineAttrs?.[index]?.dong) line.classList.add("is-dong");
  appendLineGraphic(line, yang);
  line.addEventListener("click", (event) => options.onLineClick?.(index, event.shiftKey));
}

function renderPlainRow(
  parent: HTMLElement,
  options: GuaRenderOptions,
  index: number,
  wuxing?: Wuxing,
  dongMark?: string,
): void {
  const { block } = options;
  const yang = block.lines[index] === "1";
  const row = appendEl(parent, "div", "yigua-yao-row");
  if (options.interactive && options.onLineClick) {
    appendLineButton(row, options, index, yang, wuxing);
  } else {
    const line = appendEl(row, "div", `yigua-line ${yang ? "is-yang" : "is-yin"}${wuxing ? ` wuxing-${wuxing}` : ""}`);
    appendLineGraphic(line, yang);
  }
  if (dongMark) appendEl(row, "span", "yigua-dong-mark", dongMark);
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
  const gua = guaFromLines(block.lines);
  if (!gua || gua.kind !== "hexagram") {
    renderPlainBody(container, options);
    return;
  }
  const yongSide = meihuaYongSide(block);
  // 梅花动爻：仅标最低爻位的动爻（单动），阳动标 O、阴动标 X，显示在该爻右侧。
  const firstDong = (block.lineAttrs ?? []).findIndex((attr) => attr.dong === true);
  const dongMark = (index: number): string | undefined =>
    index === firstDong ? (block.lines[index] === "1" ? "O" : "X") : undefined;
  const sides = appendEl(container, "div", "yigua-sides");

  const upper = appendEl(sides, "div", "yigua-side is-upper");
  appendEl(
    upper,
    "span",
    "yigua-side-label",
    yongSide === "upper" ? "用卦" : yongSide === "lower" ? "体卦" : "",
  );
  const upperLines = appendEl(upper, "div", "yigua-side-lines");
  for (let index = 5; index >= 3; index -= 1) renderPlainRow(upperLines, options, index, gua.upper.wuxing, dongMark(index));

  const lower = appendEl(sides, "div", "yigua-side is-lower");
  appendEl(
    lower,
    "span",
    "yigua-side-label",
    yongSide === "lower" ? "用卦" : yongSide === "upper" ? "体卦" : "",
  );
  const lowerLines = appendEl(lower, "div", "yigua-side-lines");
  for (let index = 2; index >= 0; index -= 1) renderPlainRow(lowerLines, options, index, gua.lower.wuxing, dongMark(index));
}

function renderLiuyaoBody(container: HTMLElement, options: GuaRenderOptions): void {
  const { block } = options;
  const editing = options.interactive === true && options.onLineAttr !== undefined;
  const hide = hideFucang(block);
  const head = appendEl(container, "div", editing ? "yigua-ly-head is-editing" : "yigua-ly-head");
  const titles = editing
    ? hide
      ? ["六亲", "纳甲", "爻画", ""]
      : ["六神", "六亲", "纳甲", "爻画", "", "世应", "伏神"]
    : hide
      ? ["六亲", "爻画", ""]
      : ["六神", "六亲", "爻画", "", "世应", "伏神"];
  for (const title of titles) {
    const th = appendEl(head, "span", "yigua-ly-th", title);
    // 派生卡六亲从本卦宫：tooltip 说明一次，不每行重复。
    if (hide && title === "六亲") th.title = "六亲从本卦宫";
  }

  const body = appendEl(container, "div", "yigua-ly-body");
  for (let index = block.lines.length - 1; index >= 0; index -= 1) {
    const yang = block.lines[index] === "1";
    const attr = block.lineAttrs?.[index];
    const dongMark = attr?.dong === true ? (yang ? "O" : "X") : "";
    const row = appendEl(body, "div", editing ? "yigua-ly-row is-editing" : "yigua-ly-row");

    if (editing) {
      // 六神 / 六亲：下拉框；纳甲、伏神（仅本卦）：输入框；爻画：点击翻转、Shift 设动爻；世应：点选。
      // 六神/世应只属本卦：派生卡不渲染这两列。
      if (!hide) appendTextPicker(row, LIU_SHEN, attr?.liushen, (liushen) => options.onLineAttr?.(index, { liushen }));
      appendTextPicker(row, LIU_QIN, attr?.liuqin, (liuqin) => options.onLineAttr?.(index, { liuqin }));
      const nayin = appendEl(row, "input", "yigua-ly-nayin-input");
      nayin.type = "text";
      nayin.value = attr?.nayin ?? "";
      nayin.addEventListener("change", () => options.onLineAttr?.(index, { nayin: nayin.value.trim() || undefined }));
      appendLineButton(row, options, index, yang);
      appendEl(row, "span", "yigua-ly-dong", dongMark);
      // 世应：单格按钮，点击在 空→世→应→空 间循环；仅本卦。
      if (!hide) {
        const isShi = block.meta?.shi?.includes(index) === true;
        const isYing = block.meta?.ying?.includes(index) === true;
        const label = isShi ? "世" : isYing ? "应" : "";
        const btn = appendEl(row, "button", `yigua-shiying-btn${isShi || isYing ? " is-active" : ""}`, label);
        btn.type = "button";
        btn.addEventListener("click", () => options.onShiYing?.(index));
      }
      if (!hide) {
        const fucang = appendEl(row, "input", "yigua-ly-fucang-input");
        fucang.type = "text";
        fucang.value = attr?.fucang ?? "";
        fucang.addEventListener("change", () => options.onLineAttr?.(index, { fucang: fucang.value.trim() || undefined }));
      }
    } else {
      if (!hide) appendEl(row, "span", "yigua-ly-liushen", attr?.liushen ?? "");
      appendEl(row, "span", "yigua-ly-nayin", formatLiuqinNayin(attr ?? {}));
      const line = appendEl(row, "div", `yigua-line ${yang ? "is-yang" : "is-yin"}${attr?.dong ? " is-dong" : ""}`);
      appendLineGraphic(line, yang);
      appendEl(row, "span", "yigua-ly-dong", dongMark);
      if (!hide) {
        const isShi = block.meta?.shi?.includes(index) === true;
        const isYing = block.meta?.ying?.includes(index) === true;
        const shiYing = isShi && isYing ? "世应" : isShi ? "世" : isYing ? "应" : "";
        appendEl(row, "span", "yigua-ly-shiying", shiYing);
      }
      if (!hide) appendEl(row, "span", "yigua-ly-fucang", attr?.fucang ?? "");
    }
  }
}

function renderFooter(container: HTMLElement, options: GuaRenderOptions): void {
  const { block } = options;
  const canShowText = options.onShowText !== undefined && guaFromLines(block.lines)?.kind === "hexagram";
  if (!options.interactive && !canShowText) return;
  const footer = appendEl(container, "div", "yigua-gua-footer");
  if (canShowText) {
    const showText = appendEl(footer, "button", "yigua-action-button", "经文");
    showText.type = "button";
    showText.disabled = options.pending === true;
    showText.addEventListener("click", () => options.onShowText?.());
  }
  // 装卦：六爻六位卡可用（含变卦/互卦派生卡，按本卦宫论六亲）。
  if (options.onZhuangGua && block.mode === "liuyao" && block.lines.length === 6) {
    const zhuangGua = appendEl(footer, "button", "yigua-action-button", "装卦");
    zhuangGua.type = "button";
    zhuangGua.disabled = options.pending === true;
    zhuangGua.addEventListener("click", options.onZhuangGua);
  }
  const canDerive =
    (block.mode === "meihua" || block.mode === "liuyao") &&
    block.lines.length === 6 &&
    !isDerivedLabel(block.label);
  if (options.onDerive && canDerive) {
    const derive = appendEl(footer, "button", "yigua-action-button", "派生");
    derive.type = "button";
    derive.disabled = options.pending === true;
    derive.addEventListener("click", options.onDerive);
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
  container.classList.toggle("hide-fucang", block.mode === "liuyao" && hideFucang(block));
  container.classList.toggle("is-interactive", options.interactive === true);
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
    title.addEventListener("click", options.onSelectGua);
  } else {
    appendEl(header, "div", "yigua-gua-title", gua.name);
  }
  if (gua.kind === "trigram") appendEl(header, "span", "yigua-gua-symbol", gua.symbol);
  if (gua.kind === "hexagram") {
    if (block.mode === "liuyao") {
      const xing = guaXing(gua);
      appendEl(header, "span", "yigua-gua-palace", `（${gua.palace}）${xing ?? ""}`);
    } else {
      appendEl(header, "span", "yigua-gua-palace", gua.palace);
    }
  }
  // 普通模式隐藏本/互/变角色文字；自定义标签及梅花、六爻的角色标签保留。
  const hidePlainRoleLabel = block.mode === undefined &&
    (block.label === "本卦" || isDerivedLabel(block.label));
  if (block.label && !hidePlainRoleLabel) appendEl(header, "span", "yigua-gua-label", block.label);

  if (block.mode === "liuyao") {
    renderLiuyaoBody(container, options);
  } else if (block.mode === "meihua") {
    renderMeihuaBody(container, options);
  } else {
    renderPlainBody(container, options);
  }

  renderFooter(container, options);
}
