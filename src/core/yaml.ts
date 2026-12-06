import { hasLineAttr, type GuaLineAttr, type GuaMeta } from "./attrs";
import { lineName } from "./gua";

export interface YamlBlock {
  readonly lines: string;
  readonly mode?: string;
  readonly label?: string;
  readonly notes?: readonly string[];
  readonly meta?: GuaMeta;
  readonly lineAttrs?: readonly GuaLineAttr[];
}

interface SourceLine {
  readonly indent: number;
  readonly text: string;
}

function splitLines(source: string): SourceLine[] {
  const result: SourceLine[] = [];
  for (const raw of source.replace(/\r\n?/g, "\n").split("\n")) {
    const withoutComment = raw.replace(/#.*$/, "");
    if (withoutComment.trim() === "") continue;
    result.push({
      indent: withoutComment.length - withoutComment.trimStart().length,
      text: withoutComment.trim(),
    });
  }
  return result;
}

function parseValue(text: string): unknown {
  const value = text.trim();
  if (value === "") return null;
  if (value.length >= 2
    && ((value.startsWith('"') && value.endsWith('"'))
      || (value.startsWith("'") && value.endsWith("'")))) {
    return value.slice(1, -1);
  }
  if (value === "true") return true;
  if (value === "false") return false;
  if (/^-?\d+$/.test(value)) return Number(value);
  return value;
}

function splitKeyValue(text: string): { readonly key: string; readonly value: unknown } | null {
  const index = text.search(/[:：]/);
  if (index < 0) return null;
  const key = text.slice(0, index).trim();
  if (!key) return null;
  return { key, value: parseValue(text.slice(index + 1)) };
}

function parseInlineMap(text: string): Record<string, unknown> | null {
  const trimmed = text.trim();
  if (!trimmed.startsWith("{") || !trimmed.endsWith("}")) return null;
  const body = trimmed.slice(1, -1).trim();
  const result: Record<string, unknown> = {};
  if (!body) return result;
  for (const part of body.split(",")) {
    const pair = splitKeyValue(part);
    if (!pair) return null;
    result[pair.key] = pair.value;
  }
  return result;
}

/**
 * Parse the plugin's YAML subset: a top-level list of gua items, each with an
 * optional meta mapping and a yao list of per-line attribute mappings.
 * Return null when the shape is not understood, so callers fail closed.
 */
export function parseYamlGroup(source: string): Record<string, unknown>[] | null {
  const lines = splitLines(source);
  if (lines.length === 0) return null;

  const blocks: Record<string, unknown>[] = [];
  let current: Record<string, unknown> | null = null;
  let section: "top" | "meta" | "yao" = "top";
  let yaoItem: Record<string, unknown> | null = null;

  for (const line of lines) {
    if (line.indent === 0 && line.text.startsWith("- ")) {
      current = {};
      blocks.push(current);
      section = "top";
      yaoItem = null;
      const rest = line.text.slice(2).trim();
      if (rest) {
        const inline = parseInlineMap(rest);
        if (inline) Object.assign(current, inline);
        else {
          const pair = splitKeyValue(rest);
          if (!pair) return null;
          current[pair.key] = pair.value;
        }
      }
      continue;
    }

    if (!current) return null;

    if (line.indent === 4 && line.text.startsWith("- ")) {
      if (section !== "yao") return null;
      const list = (current.yao as Record<string, unknown>[]) ?? [];
      yaoItem = {};
      list.push(yaoItem);
      current.yao = list;
      const rest = line.text.slice(2).trim();
      if (rest) {
        const inline = parseInlineMap(rest);
        if (inline) Object.assign(yaoItem, inline);
        else {
          const pair = splitKeyValue(rest);
          if (!pair) return null;
          yaoItem[pair.key] = pair.value;
        }
      }
      continue;
    }

    const pair = splitKeyValue(line.text);
    if (!pair) return null;

    if (line.indent === 2) {
      if (pair.value === null) {
        if (pair.key === "meta") {
          section = "meta";
          current.meta = {};
        } else if (pair.key === "yao") {
          section = "yao";
          current.yao = [];
          yaoItem = null;
        } else {
          return null;
        }
        continue;
      }
      section = "top";
      current[pair.key] = pair.value;
      continue;
    }

    if (line.indent === 4) {
      if (section !== "meta") return null;
      const meta = (current.meta as Record<string, unknown>) ?? {};
      meta[pair.key] = pair.value;
      current.meta = meta;
      continue;
    }

    if (line.indent === 6) {
      if (section !== "yao" || !yaoItem) return null;
      yaoItem[pair.key] = pair.value;
      continue;
    }

    return null;
  }

  return blocks;
}

function quote(value: string): string {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

function metaEntries(meta: GuaMeta): ReadonlyArray<readonly [string, string]> {
  const entries: [string, string][] = [];
  if (meta.shi && meta.shi.length > 0) entries.push(["shi", meta.shi.join(",")]);
  if (meta.ying && meta.ying.length > 0) entries.push(["ying", meta.ying.join(",")]);
  return entries;
}

function yaoEntries(attr: GuaLineAttr): ReadonlyArray<readonly [string, string]> {
  const entries: [string, string][] = [];
  if (attr.liuqin) entries.push(["liuqin", quote(attr.liuqin)]);
  if (attr.liushen) entries.push(["liushen", quote(attr.liushen)]);
  if (attr.dizhi) entries.push(["dizhi", quote(attr.dizhi)]);
  if (attr.dong !== undefined) entries.push(["dong", String(attr.dong)]);
  if (attr.fucang) entries.push(["fucang", quote(attr.fucang)]);
  if (attr.nayin) entries.push(["nayin", quote(attr.nayin)]);
  return entries;
}

/** Serialize one gua group into the YAML subset. */
export function serializeGroupYaml(blocks: readonly YamlBlock[]): string {
  const rows: string[] = [];
  for (const block of blocks) {
    rows.push(`- lines: ${quote(block.lines)}`);
    if (block.mode) rows.push(`  mode: ${block.mode}`);
    if (block.label) rows.push(`  label: ${quote(block.label)}`);

    const meta = metaEntries(block.meta ?? {});
    if (meta.length > 0) {
      rows.push("  meta:");
      for (const [key, value] of meta) rows.push(`    ${key}: ${value}`);
    }

    for (let index = 0; index < (block.notes?.length ?? 0); index += 1) {
      const note = block.notes?.[index]?.trim() ?? "";
      if (note) rows.push(`  ${lineName(index, block.lines.length)}: ${quote(note)}`);
    }

    const yao = block.lineAttrs ?? [];
    if (yao.some(hasLineAttr)) {
      rows.push("  yao:");
      for (const attr of yao) {
        const entries = yaoEntries(attr);
        if (entries.length === 0) {
          rows.push("    - {}");
          continue;
        }
        rows.push(`    - ${entries[0]?.[0]}: ${entries[0]?.[1]}`);
        for (let index = 1; index < entries.length; index += 1) {
          const entry = entries[index];
          if (entry) rows.push(`      ${entry[0]}: ${entry[1]}`);
        }
      }
    }
  }
  return rows.join("\n");
}
