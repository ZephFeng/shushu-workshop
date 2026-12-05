import { isValidGuaLines, lineName, toggleGuaLine } from "./gua";

export type GuaMode = "liuyao";

export interface GuaBlock {
  readonly lines: string;
  readonly mode?: GuaMode;
  /** Zero-based, bottom-up; empty strings are not serialized. */
  readonly notes: readonly string[];
}

export interface BlockHint {
  readonly lineStart: number;
  readonly lineEnd: number;
}

export type ParseBlockResult =
  | { readonly ok: true; readonly block: GuaBlock }
  | { readonly ok: false; readonly error: string };

export type ReplaceBlockResult =
  | { readonly ok: true; readonly text: string }
  | { readonly ok: false; readonly error: string };

export function createGuaBlock(lines: string): GuaBlock {
  if (!isValidGuaLines(lines)) throw new Error("爻数据必须是三位或六位阴阳数据。");
  return { lines, notes: Array.from({ length: lines.length }, () => "") };
}

export function toggleBlockLine(block: GuaBlock, index: number): GuaBlock {
  return { ...block, lines: toggleGuaLine(block.lines, index), notes: [...block.notes] };
}

export function enableLiuyao(block: GuaBlock): GuaBlock {
  if (block.lines.length !== 6) throw new Error("只有六十四卦可以开启六爻手工标注。");
  return { ...block, mode: "liuyao", notes: [...block.notes] };
}

export function setBlockNote(block: GuaBlock, index: number, text: string): GuaBlock {
  if (block.mode !== "liuyao") throw new Error("请先开启六爻手工标注。");
  if (!Number.isInteger(index) || index < 0 || index >= block.lines.length) {
    throw new RangeError("无效的爻位。");
  }
  const notes = [...block.notes];
  notes[index] = text.trim();
  return { ...block, notes };
}

export function serializeBlockSource(block: GuaBlock): string {
  if (!isValidGuaLines(block.lines)) throw new Error("爻数据必须是三位或六位阴阳数据。");
  if (block.mode !== "liuyao" && block.notes.some((note) => note.trim() !== "")) {
    throw new Error("普通展示卦不能包含六爻标注。");
  }
  const rows = [block.lines];
  if (block.mode === "liuyao") rows.push("mode: liuyao");
  for (let index = 0; index < block.lines.length; index += 1) {
    const note = block.notes[index]?.trim() ?? "";
    if (note) rows.push(`${lineName(index, block.lines.length)}: ${note}`);
  }
  return rows.join("\n");
}

export function toYiguaMarkdown(block: GuaBlock): string {
  return `\`\`\`yigua\n${serializeBlockSource(block)}\n\`\`\``;
}

function withoutOuterBlankRows(source: string): string[] {
  const rows = source.replace(/\r\n?/g, "\n").split("\n");
  while (rows.length > 0 && rows[0]?.trim() === "") rows.shift();
  while (rows.length > 0 && rows[rows.length - 1]?.trim() === "") rows.pop();
  return rows;
}

function noteIndex(label: string, length: number): number {
  let index: number;
  switch (label) {
    case "初爻": index = 0; break;
    case "二爻": index = 1; break;
    case "三爻": index = 2; break;
    case "四爻": index = 3; break;
    case "五爻": index = 4; break;
    case "上爻": index = length - 1; break;
    default: return -1;
  }
  if (index < 0 || index >= length) return -1;
  // A trigram's top line is called 上爻, not 三爻.
  if (index === length - 1 && label !== "上爻") return -1;
  return index;
}

export function parseBlockSource(source: string): ParseBlockResult {
  const rows = withoutOuterBlankRows(source);
  const lines = rows[0]?.trim() ?? "";
  if (!isValidGuaLines(lines)) {
    return { ok: false, error: "第一行必须是三位（八卦）或六位（六十四卦）的 0/1 爻数据。" };
  }

  const notes = Array.from({ length: lines.length }, () => "");
  const seenNotes = new Set<number>();
  let mode: GuaMode | undefined;
  let hasNoteRow = false;

  for (let rowIndex = 1; rowIndex < rows.length; rowIndex += 1) {
    const row = rows[rowIndex]?.trim() ?? "";
    if (!row) continue;
    const modeMatch = /^mode\s*[:：]\s*(\S+)\s*$/.exec(row);
    if (modeMatch) {
      if (mode) return { ok: false, error: "mode 字段只能出现一次。" };
      if (modeMatch[1] !== "liuyao") return { ok: false, error: `不支持的 mode：${modeMatch[1] ?? ""}` };
      mode = "liuyao";
      continue;
    }

    const noteMatch = /^(初爻|二爻|三爻|四爻|五爻|上爻)\s*[:：](.*)$/.exec(row);
    const label = noteMatch?.[1];
    if (!noteMatch || !label) return { ok: false, error: `无法识别的内容：${row}` };
    const index = noteIndex(label, lines.length);
    if (index < 0) return { ok: false, error: `该爻位标签不适用于此卦：${label}` };
    if (seenNotes.has(index)) return { ok: false, error: `重复的爻位标注：${label}` };
    seenNotes.add(index);
    hasNoteRow = true;
    notes[index] = (noteMatch[2] ?? "").trim();
  }

  if (hasNoteRow && mode !== "liuyao") {
    return { ok: false, error: "爻旁标注需要先添加 mode: liuyao。" };
  }
  return { ok: true, block: { lines, ...(mode ? { mode } : {}), notes } };
}

interface TextLine {
  readonly start: number;
  readonly contentEnd: number;
  readonly end: number;
}

function scanLines(text: string): TextLine[] {
  const rows: TextLine[] = [];
  let start = 0;
  let index = 0;
  while (index < text.length) {
    const char = text[index];
    if (char !== "\n" && char !== "\r") {
      index += 1;
      continue;
    }
    const contentEnd = index;
    if (char === "\r" && text[index + 1] === "\n") index += 1;
    index += 1;
    rows.push({ start, contentEnd, end: index });
    start = index;
  }
  rows.push({ start, contentEnd: text.length, end: text.length });
  return rows;
}

/**
 * Replace only the body at the supplied section location. There is deliberately
 * no content-only fallback: a stale or ambiguous location fails closed.
 */
export function replaceBlockSource(
  text: string,
  hint: BlockHint,
  expectedSource: string,
  nextSource: string,
): ReplaceBlockResult {
  if (!Number.isInteger(hint.lineStart) || !Number.isInteger(hint.lineEnd)) {
    return { ok: false, error: "代码块行号无效。" };
  }
  const rows = scanLines(text);
  if (hint.lineStart < 0 || hint.lineEnd >= rows.length || hint.lineEnd < hint.lineStart + 2) {
    return { ok: false, error: "代码块位置已变化，请等待笔记重新渲染后再试。" };
  }

  const openingRow = rows[hint.lineStart];
  const closingRow = rows[hint.lineEnd];
  if (!openingRow || !closingRow) return { ok: false, error: "代码块位置无效。" };
  const opening = /^\s{0,3}(`{3,}|~{3,})[ \t]*yigua[ \t]*$/.exec(
    text.slice(openingRow.start, openingRow.contentEnd),
  );
  const closing = /^\s{0,3}(`{3,}|~{3,})[ \t]*$/.exec(
    text.slice(closingRow.start, closingRow.contentEnd),
  );
  const openingFence = opening?.[1];
  const closingFence = closing?.[1];
  if (!openingFence || !closingFence || openingFence[0] !== closingFence[0] || closingFence.length < openingFence.length) {
    return { ok: false, error: "目标位置已不是有效的 yigua 代码块，未执行写入。" };
  }

  const innerRows = rows.slice(hint.lineStart + 1, hint.lineEnd);
  const actualSource = innerRows.map((row) => text.slice(row.start, row.contentEnd)).join("\n");
  if (withoutOuterBlankRows(actualSource).join("\n") !== withoutOuterBlankRows(expectedSource).join("\n")) {
    return { ok: false, error: "卦象内容已在写入前发生变化，未覆盖新内容。" };
  }

  const parsed = parseBlockSource(nextSource);
  if (!parsed.ok) return { ok: false, error: parsed.error };
  const firstInnerRow = innerRows[0];
  if (!firstInnerRow) return { ok: false, error: "代码块内容为空。" };
  const eol = text.slice(openingRow.contentEnd, openingRow.end) || "\n";
  const canonicalNext = serializeBlockSource(parsed.block).split("\n").join(eol);
  return {
    ok: true,
    text: `${text.slice(0, firstInnerRow.start)}${canonicalNext}${eol}${text.slice(closingRow.start)}`,
  };
}
