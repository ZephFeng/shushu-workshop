import {
  normalizeLineAttr,
  normalizeMeta,
  normalizeSiZhi,
  type GuaLineAttr,
  type GuaMeta,
  type GuaSiZhi,
} from "./attrs";
import { isValidGuaLines, lineName, toggleGuaLine } from "./gua";
import { parseYamlDocument, serializeGroupYaml } from "./yaml";

export type GuaMode = "liuyao" | "meihua";

export interface GuaBlock {
  readonly lines: string;
  readonly mode?: GuaMode;
  readonly label?: string;
  /** Zero-based, bottom-up; empty strings are not serialized. */
  readonly notes: readonly string[];
  readonly meta?: GuaMeta;
  readonly lineAttrs?: readonly GuaLineAttr[];
}

export interface BlockHint {
  readonly lineStart: number;
  readonly lineEnd: number;
}

export type ParseBlockResult =
  | { readonly ok: true; readonly block: GuaBlock }
  | { readonly ok: false; readonly error: string };

export type ParseGroupResult =
  | { readonly ok: true; readonly blocks: readonly GuaBlock[]; readonly sizhi?: GuaSiZhi }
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
  return setGuaMode(block, "liuyao");
}

export function setGuaMode(block: GuaBlock, mode: GuaMode | undefined): GuaBlock {
  if (mode === "liuyao" && block.lines.length !== 6) {
    throw new Error("只有六十四卦可以开启六爻手工标注。");
  }
  const next: Record<string, unknown> = { ...block };
  if (mode) next.mode = mode;
  else delete next.mode;
  // 切到梅花：规范为单动爻（保留最低爻位的动爻，其余清除），避免六爻多动被带入。
  if (mode === "meihua" && block.lineAttrs) {
    const firstDong = block.lineAttrs.findIndex((attr) => attr.dong === true);
    next.lineAttrs = block.lineAttrs.map((attr, index) => {
      if (attr.dong === true && index !== firstDong) {
        const cleaned = { ...attr };
        delete cleaned.dong;
        return cleaned;
      }
      return attr;
    });
  }
  return next as unknown as GuaBlock;
}

export function setBlockMeta(block: GuaBlock, meta: GuaMeta | undefined): GuaBlock {
  const next: Record<string, unknown> = { ...block };
  if (meta) {
    const normalized = normalizeMeta(meta, block.lines.length);
    if (!normalized) throw new Error("世/应爻位无效。");
    next.meta = normalized;
  } else {
    delete next.meta;
  }
  return next as unknown as GuaBlock;
}

export function setBlockLineAttr(
  block: GuaBlock,
  index: number,
  attr: GuaLineAttr,
): GuaBlock {
  if (!Number.isInteger(index) || index < 0 || index >= block.lines.length) {
    throw new RangeError("无效的爻位。");
  }
  const normalized = normalizeLineAttr(attr);
  if (!normalized) throw new Error("六亲/六神/地支不在词表内。");
  const lineAttrs = Array.from(
    { length: block.lines.length },
    (_, lineIndex) => block.lineAttrs?.[lineIndex] ?? {},
  );
  lineAttrs[index] = normalized;
  return { ...block, lineAttrs, notes: [...block.notes] };
}

/** 切换动爻：梅花保持单动爻（设新清旧、再点取消）；六爻各爻独立切换。 */
export function toggleDong(block: GuaBlock, index: number): GuaBlock {
  if (!Number.isInteger(index) || index < 0 || index >= block.lines.length) {
    throw new RangeError("无效的爻位。");
  }
  const wasDong = block.lineAttrs?.[index]?.dong === true;
  const lineAttrs = Array.from({ length: block.lines.length }, (_, lineIndex) => {
    const next = { ...(block.lineAttrs?.[lineIndex] ?? {}) };
    if (block.mode === "meihua") {
      if (lineIndex === index && !wasDong) next.dong = true;
      else delete next.dong;
    } else if (lineIndex === index) {
      if (wasDong) delete next.dong;
      else next.dong = true;
    }
    return next;
  });
  return { ...block, lineAttrs, notes: [...block.notes] };
}

/**
 * 世应单击循环：空→世→应→空。每爻世/应独立、互不冲突（世/应位置可多个）。
 * meta.shi/ying 为位置数组，切换只影响当前爻。
 */
export function cycleShiYing(block: GuaBlock, index: number): GuaBlock {
  if (!Number.isInteger(index) || index < 0 || index >= block.lines.length) {
    throw new RangeError("无效的爻位。");
  }
  const shi = [...(block.meta?.shi ?? [])];
  const ying = [...(block.meta?.ying ?? [])];
  const isShi = shi.includes(index);
  const isYing = ying.includes(index);
  let nextShi = shi;
  let nextYing = ying;
  if (isShi) {
    // 世 → 应
    nextShi = shi.filter((i) => i !== index);
    if (!nextYing.includes(index)) nextYing = [...nextYing, index];
  } else if (isYing) {
    // 应 → 空
    nextYing = ying.filter((i) => i !== index);
  } else {
    // 空 → 世
    if (!nextShi.includes(index)) nextShi = [...nextShi, index];
  }
  nextShi.sort((a, b) => a - b);
  nextYing.sort((a, b) => a - b);
  const meta: { shi?: number[]; ying?: number[] } = {};
  if (nextShi.length > 0) meta.shi = nextShi;
  if (nextYing.length > 0) meta.ying = nextYing;
  return Object.keys(meta).length > 0 ? setBlockMeta(block, meta) : setBlockMeta(block, undefined);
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
  return serializeGroupSource([block]);
}

export function serializeGroupSource(blocks: readonly GuaBlock[], sizhi?: GuaSiZhi): string {
  if (blocks.length === 0) throw new Error("一个卦象组至少需要一个卦。");
  for (const block of blocks) {
    if (!isValidGuaLines(block.lines)) throw new Error("爻数据必须是三位或六位阴阳数据。");
    if (block.label && /[\r\n]/.test(block.label)) {
      throw new Error("label 说明只能是单行文本。");
    }
  }
  return serializeGroupYaml(blocks, sizhi);
}

export function toYiguaMarkdown(block: GuaBlock): string {
  return `\`\`\`yigua\n${serializeGroupSource([block])}\n\`\`\``;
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

/** Legacy single-gua block parser, kept for reading old notes. */
export function parseBlockSource(source: string): ParseBlockResult {
  const rows = withoutOuterBlankRows(source);
  const lines = rows[0]?.trim() ?? "";
  if (!isValidGuaLines(lines)) {
    return { ok: false, error: "第一行必须是三位（八卦）或六位（六十四卦）的 0/1 爻数据。" };
  }

  const notes = Array.from({ length: lines.length }, () => "");
  const seenNotes = new Set<number>();
  let mode: GuaMode | undefined;
  let label: string | undefined;
  let hasLabel = false;
  let hasNoteRow = false;

  for (let rowIndex = 1; rowIndex < rows.length; rowIndex += 1) {
    const row = rows[rowIndex]?.trim() ?? "";
    if (!row) continue;
    const modeMatch = /^mode\s*[:：]\s*(\S+)\s*$/.exec(row);
    if (modeMatch) {
      if (mode) return { ok: false, error: "mode 字段只能出现一次。" };
      const value = modeMatch[1];
      if (value !== "liuyao" && value !== "meihua") {
        return { ok: false, error: `不支持的 mode：${value ?? ""}` };
      }
      mode = value;
      continue;
    }

    const labelMatch = /^label\s*[:：](.*)$/.exec(row);
    if (labelMatch) {
      if (hasLabel) return { ok: false, error: "label 字段只能出现一次。" };
      hasLabel = true;
      label = (labelMatch[1] ?? "").trim();
      continue;
    }

    const noteMatch = /^(初爻|二爻|三爻|四爻|五爻|上爻)\s*[:：](.*)$/.exec(row);
    const lineLabel = noteMatch?.[1];
    if (!noteMatch || !lineLabel) return { ok: false, error: `无法识别的内容：${row}` };
    const index = noteIndex(lineLabel, lines.length);
    if (index < 0) return { ok: false, error: `该爻位标签不适用于此卦：${lineLabel}` };
    if (seenNotes.has(index)) return { ok: false, error: `重复的爻位标注：${lineLabel}` };
    seenNotes.add(index);
    hasNoteRow = true;
    notes[index] = (noteMatch[2] ?? "").trim();
  }

  if (hasNoteRow && mode !== "liuyao") {
    return { ok: false, error: "爻旁标注需要先添加 mode: liuyao。" };
  }
  return {
    ok: true,
    block: { lines, ...(mode ? { mode } : {}), ...(label ? { label } : {}), notes },
  };
}

function parseLegacyGroupSource(rows: readonly string[]): ParseGroupResult {
  const records: string[][] = [[]];
  for (const row of rows) {
    if (row.trim() === "---") records.push([]);
    else records[records.length - 1]?.push(row);
  }

  const blocks: GuaBlock[] = [];
  for (let index = 0; index < records.length; index += 1) {
    const record = records[index] ?? [];
    if (record.every((row) => row.trim() === "")) {
      return { ok: false, error: `第 ${index + 1} 个卦为空，请检查 --- 分隔符。` };
    }
    const parsed = parseBlockSource(record.join("\n"));
    if (!parsed.ok) return { ok: false, error: `第 ${index + 1} 个卦：${parsed.error}` };
    blocks.push(parsed.block);
  }
  return { ok: true, blocks };
}

const ALLOWED_BLOCK_KEYS = new Set([
  "lines", "mode", "label", "meta", "yao",
  "初爻", "二爻", "三爻", "四爻", "五爻", "上爻",
]);

function parseYamlGroupSource(source: string): ParseGroupResult {
  const doc = parseYamlDocument(source);
  if (!doc) return { ok: false, error: "YAML 内容无法解析。" };

  const blocks: GuaBlock[] = [];
  for (let index = 0; index < doc.gua.length; index += 1) {
    const item = doc.gua[index];
    if (!item) continue;
    for (const key of Object.keys(item)) {
      if (!ALLOWED_BLOCK_KEYS.has(key)) {
        return { ok: false, error: `第 ${index + 1} 个卦：无法识别的字段：${key}` };
      }
    }
    const lines = typeof item.lines === "string" ? item.lines.trim() : "";
    if (!isValidGuaLines(lines)) {
      return { ok: false, error: `第 ${index + 1} 个卦：lines 必须是三位或六位 0/1 爻数据。` };
    }

    const modeText = item.mode === undefined ? undefined : String(item.mode).trim();
    let mode: GuaMode | undefined;
    if (modeText !== undefined) {
      if (modeText !== "liuyao" && modeText !== "meihua") {
        return { ok: false, error: `第 ${index + 1} 个卦：不支持的 mode：${modeText}` };
      }
      mode = modeText;
    }

    const label = typeof item.label === "string" && item.label.trim() !== ""
      ? item.label.trim()
      : undefined;

    const notes = Array.from({ length: lines.length }, () => "");
    for (const key of Object.keys(item)) {
      const notePosition = noteIndex(key, lines.length);
      if (notePosition >= 0 && typeof item[key] === "string") {
        notes[notePosition] = (item[key] as string).trim();
      }
    }

    let meta: GuaMeta | undefined;
    if (item.meta !== undefined) {
      if (typeof item.meta !== "object" || item.meta === null || Array.isArray(item.meta)) {
        return { ok: false, error: `第 ${index + 1} 个卦：meta 格式无效。` };
      }
      const normalized = normalizeMeta(item.meta as Record<string, unknown>, lines.length);
      if (!normalized) return { ok: false, error: `第 ${index + 1} 个卦：世/应爻位无效。` };
      meta = normalized;
    }

    let lineAttrs: GuaLineAttr[] | undefined;
    if (item.yao !== undefined) {
      if (!Array.isArray(item.yao) || item.yao.length !== lines.length) {
        return { ok: false, error: `第 ${index + 1} 个卦：yao 数量必须与爻数一致。` };
      }
      const attrs: GuaLineAttr[] = [];
      for (const entry of item.yao) {
        if (typeof entry !== "object" || entry === null) {
          return { ok: false, error: `第 ${index + 1} 个卦：yao 项格式无效。` };
        }
        const normalized = normalizeLineAttr(entry as Record<string, unknown>);
        if (!normalized) {
          return { ok: false, error: `第 ${index + 1} 个卦：六亲/六神/地支不在词表内。` };
        }
        attrs.push(normalized);
      }
      lineAttrs = attrs;
    }

    blocks.push({
      lines,
      ...(mode ? { mode } : {}),
      ...(label ? { label } : {}),
      notes,
      ...(meta ? { meta } : {}),
      ...(lineAttrs ? { lineAttrs } : {}),
    });
  }
  const sizhi = doc.sizhi ? normalizeSiZhi(doc.sizhi) : null;
  return {
    ok: true,
    blocks,
    ...(sizhi ? { sizhi } : {}),
  };
}

export function parseGroupSource(source: string): ParseGroupResult {
  const rows = source.replace(/\r\n?/g, "\n").split("\n");
  const first = rows.find((row) => row.trim() !== "")?.trim() ?? "";
  if (first.startsWith("- ") || /^(sizhi|gua)\s*[:：]/.test(first)) {
    return parseYamlGroupSource(source);
  }
  return parseLegacyGroupSource(rows);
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

  const parsed = parseGroupSource(nextSource);
  if (!parsed.ok) return { ok: false, error: parsed.error };
  const firstInnerRow = innerRows[0];
  if (!firstInnerRow) return { ok: false, error: "代码块内容为空。" };
  const eol = text.slice(openingRow.contentEnd, openingRow.end) || "\n";
  const canonicalNext = serializeGroupSource(parsed.blocks, parsed.sizhi).split("\n").join(eol);
  return {
    ok: true,
    text: `${text.slice(0, firstInnerRow.start)}${canonicalNext}${eol}${text.slice(closingRow.start)}`,
  };
}

/** Remove an entire yigua code block (including fences) after validating location and content. */
export function removeBlockSource(
  text: string,
  hint: BlockHint,
  expectedSource: string,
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
    return { ok: false, error: "目标位置已不是有效的 yigua 代码块，未执行删除。" };
  }

  const innerRows = rows.slice(hint.lineStart + 1, hint.lineEnd);
  const actualSource = innerRows.map((row) => text.slice(row.start, row.contentEnd)).join("\n");
  if (withoutOuterBlankRows(actualSource).join("\n") !== withoutOuterBlankRows(expectedSource).join("\n")) {
    return { ok: false, error: "卦象内容已在删除前发生变化，未执行删除。" };
  }

  return { ok: true, text: `${text.slice(0, openingRow.start)}${text.slice(closingRow.end)}` };
}
