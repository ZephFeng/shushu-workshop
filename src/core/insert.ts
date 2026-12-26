export type InsertionPlan =
  | { readonly ok: true; readonly text: string }
  | { readonly ok: false; readonly error: string };

export interface InsertCursor {
  /** 零基行号。 */
  readonly line: number;
  /** 零基列号。 */
  readonly ch: number;
}

const OPEN_FENCE = /^\s{0,3}(`{3,}|~{3,})/;

interface FenceInfo {
  readonly char: string;
  readonly length: number;
  readonly hasInfo: boolean;
}

function fenceInfo(row: string): FenceInfo | null {
  const match = OPEN_FENCE.exec(row);
  if (!match) return null;
  const fence = match[1] ?? "";
  const rest = row.slice(match[0].length).trim();
  return { char: fence[0] ?? "", length: fence.length, hasInfo: rest.length > 0 };
}

/**
 * 规划在光标处插入一个完整代码块所需的 replaceSelection 文本。
 * 存在选区时拒绝，避免 replaceSelection 删除用户选中的原文；
 * 光标位于未闭合围栏内、或光标行本身是围栏行时拒绝，避免撕裂已有代码块；
 * 其余情况沿用侧栏插入范式：行中加换行前缀，尾部补换行把原剩余内容推到块后。
 */
export function planBlockInsertion(
  fullText: string,
  blockMarkdown: string,
  cursor: InsertCursor,
  hasSelection = false,
): InsertionPlan {
  if (hasSelection) {
    return { ok: false, error: "当前有选中文字，请先取消选择再插入排盘，避免替换原有内容。" };
  }
  const rows = fullText.replace(/\r\n?/g, "\n").split("\n");
  let open: { readonly char: string; readonly length: number } | null = null;
  for (let index = 0; index < cursor.line; index += 1) {
    const info = fenceInfo(rows[index] ?? "");
    if (!info) continue;
    if (!open) {
      open = { char: info.char, length: info.length };
    } else if (info.char === open.char && info.length >= open.length && !info.hasInfo) {
      open = null;
    }
  }
  if (open) {
    return { ok: false, error: "光标位于代码块内部，请先将光标移出代码块再插入排盘。" };
  }
  if (fenceInfo(rows[cursor.line] ?? "")) {
    return { ok: false, error: "光标所在行是代码块围栏，请先将光标移到普通文本行再插入排盘。" };
  }
  const prefix = cursor.ch > 0 ? "\n" : "";
  return { ok: true, text: `${prefix}${blockMarkdown}\n` };
}
