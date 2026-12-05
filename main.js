"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => ShushuWorkshopPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian4 = require("obsidian");

// src/app/codeblock.ts
var import_obsidian = require("obsidian");

// src/core/gua.ts
var TRIGRAM_ROWS = [
  ["\u4E7E", "\u2630", "111"],
  ["\u5151", "\u2631", "110"],
  ["\u79BB", "\u2632", "101"],
  ["\u9707", "\u2633", "100"],
  ["\u5DFD", "\u2634", "011"],
  ["\u574E", "\u2635", "010"],
  ["\u826E", "\u2636", "001"],
  ["\u5764", "\u2637", "000"]
];
var HEXAGRAM_ROWS = [
  ["\u4E7E", "\u4E7E", "\u4E7E\u4E3A\u5929", "\u4E7E", "\u4E7E\u5BAB"],
  ["\u4E7E", "\u5151", "\u5929\u6CFD\u5C65", "\u5C65", "\u826E\u5BAB"],
  ["\u4E7E", "\u79BB", "\u5929\u706B\u540C\u4EBA", "\u540C\u4EBA", "\u79BB\u5BAB"],
  ["\u4E7E", "\u9707", "\u5929\u96F7\u65E0\u5984", "\u65E0\u5984", "\u5DFD\u5BAB"],
  ["\u4E7E", "\u5DFD", "\u5929\u98CE\u59E4", "\u59E4", "\u4E7E\u5BAB"],
  ["\u4E7E", "\u574E", "\u5929\u6C34\u8BBC", "\u8BBC", "\u79BB\u5BAB"],
  ["\u4E7E", "\u826E", "\u5929\u5C71\u9041", "\u9041", "\u4E7E\u5BAB"],
  ["\u4E7E", "\u5764", "\u5929\u5730\u5426", "\u5426", "\u4E7E\u5BAB"],
  ["\u5151", "\u4E7E", "\u6CFD\u5929\u592C", "\u592C", "\u5764\u5BAB"],
  ["\u5151", "\u5151", "\u5151\u4E3A\u6CFD", "\u5151", "\u5151\u5BAB"],
  ["\u5151", "\u79BB", "\u6CFD\u706B\u9769", "\u9769", "\u574E\u5BAB"],
  ["\u5151", "\u9707", "\u6CFD\u96F7\u968F", "\u968F", "\u9707\u5BAB"],
  ["\u5151", "\u5DFD", "\u6CFD\u98CE\u5927\u8FC7", "\u5927\u8FC7", "\u9707\u5BAB"],
  ["\u5151", "\u574E", "\u6CFD\u6C34\u56F0", "\u56F0", "\u5151\u5BAB"],
  ["\u5151", "\u826E", "\u6CFD\u5C71\u54B8", "\u54B8", "\u5151\u5BAB"],
  ["\u5151", "\u5764", "\u6CFD\u5730\u8403", "\u8403", "\u5151\u5BAB"],
  ["\u79BB", "\u4E7E", "\u706B\u5929\u5927\u6709", "\u5927\u6709", "\u4E7E\u5BAB"],
  ["\u79BB", "\u5151", "\u706B\u6CFD\u777D", "\u777D", "\u826E\u5BAB"],
  ["\u79BB", "\u79BB", "\u79BB\u4E3A\u706B", "\u79BB", "\u79BB\u5BAB"],
  ["\u79BB", "\u9707", "\u706B\u96F7\u566C\u55D1", "\u566C\u55D1", "\u5DFD\u5BAB"],
  ["\u79BB", "\u5DFD", "\u706B\u98CE\u9F0E", "\u9F0E", "\u79BB\u5BAB"],
  ["\u79BB", "\u574E", "\u706B\u6C34\u672A\u6D4E", "\u672A\u6D4E", "\u79BB\u5BAB"],
  ["\u79BB", "\u826E", "\u706B\u5C71\u65C5", "\u65C5", "\u79BB\u5BAB"],
  ["\u79BB", "\u5764", "\u706B\u5730\u664B", "\u664B", "\u4E7E\u5BAB"],
  ["\u9707", "\u4E7E", "\u96F7\u5929\u5927\u58EE", "\u5927\u58EE", "\u5764\u5BAB"],
  ["\u9707", "\u5151", "\u96F7\u6CFD\u5F52\u59B9", "\u5F52\u59B9", "\u5151\u5BAB"],
  ["\u9707", "\u79BB", "\u96F7\u706B\u4E30", "\u4E30", "\u574E\u5BAB"],
  ["\u9707", "\u9707", "\u9707\u4E3A\u96F7", "\u9707", "\u9707\u5BAB"],
  ["\u9707", "\u5DFD", "\u96F7\u98CE\u6052", "\u6052", "\u9707\u5BAB"],
  ["\u9707", "\u574E", "\u96F7\u6C34\u89E3", "\u89E3", "\u9707\u5BAB"],
  ["\u9707", "\u826E", "\u96F7\u5C71\u5C0F\u8FC7", "\u5C0F\u8FC7", "\u5151\u5BAB"],
  ["\u9707", "\u5764", "\u96F7\u5730\u8C6B", "\u8C6B", "\u9707\u5BAB"],
  ["\u5DFD", "\u4E7E", "\u98CE\u5929\u5C0F\u755C", "\u5C0F\u755C", "\u5DFD\u5BAB"],
  ["\u5DFD", "\u5151", "\u98CE\u6CFD\u4E2D\u5B5A", "\u4E2D\u5B5A", "\u826E\u5BAB"],
  ["\u5DFD", "\u79BB", "\u98CE\u706B\u5BB6\u4EBA", "\u5BB6\u4EBA", "\u5DFD\u5BAB"],
  ["\u5DFD", "\u9707", "\u98CE\u96F7\u76CA", "\u76CA", "\u5DFD\u5BAB"],
  ["\u5DFD", "\u5DFD", "\u5DFD\u4E3A\u98CE", "\u5DFD", "\u5DFD\u5BAB"],
  ["\u5DFD", "\u574E", "\u98CE\u6C34\u6DA3", "\u6DA3", "\u79BB\u5BAB"],
  ["\u5DFD", "\u826E", "\u98CE\u5C71\u6E10", "\u6E10", "\u826E\u5BAB"],
  ["\u5DFD", "\u5764", "\u98CE\u5730\u89C2", "\u89C2", "\u4E7E\u5BAB"],
  ["\u574E", "\u4E7E", "\u6C34\u5929\u9700", "\u9700", "\u5764\u5BAB"],
  ["\u574E", "\u5151", "\u6C34\u6CFD\u8282", "\u8282", "\u574E\u5BAB"],
  ["\u574E", "\u79BB", "\u6C34\u706B\u65E2\u6D4E", "\u65E2\u6D4E", "\u574E\u5BAB"],
  ["\u574E", "\u9707", "\u6C34\u96F7\u5C6F", "\u5C6F", "\u574E\u5BAB"],
  ["\u574E", "\u5DFD", "\u6C34\u98CE\u4E95", "\u4E95", "\u9707\u5BAB"],
  ["\u574E", "\u574E", "\u574E\u4E3A\u6C34", "\u574E", "\u574E\u5BAB"],
  ["\u574E", "\u826E", "\u6C34\u5C71\u8E47", "\u8E47", "\u5151\u5BAB"],
  ["\u574E", "\u5764", "\u6C34\u5730\u6BD4", "\u6BD4", "\u5764\u5BAB"],
  ["\u826E", "\u4E7E", "\u5C71\u5929\u5927\u755C", "\u5927\u755C", "\u826E\u5BAB"],
  ["\u826E", "\u5151", "\u5C71\u6CFD\u635F", "\u635F", "\u826E\u5BAB"],
  ["\u826E", "\u79BB", "\u5C71\u706B\u8D32", "\u8D32", "\u826E\u5BAB"],
  ["\u826E", "\u9707", "\u5C71\u96F7\u9890", "\u9890", "\u5DFD\u5BAB"],
  ["\u826E", "\u5DFD", "\u5C71\u98CE\u86CA", "\u86CA", "\u5DFD\u5BAB"],
  ["\u826E", "\u574E", "\u5C71\u6C34\u8499", "\u8499", "\u79BB\u5BAB"],
  ["\u826E", "\u826E", "\u826E\u4E3A\u5C71", "\u826E", "\u826E\u5BAB"],
  ["\u826E", "\u5764", "\u5C71\u5730\u5265", "\u5265", "\u4E7E\u5BAB"],
  ["\u5764", "\u4E7E", "\u5730\u5929\u6CF0", "\u6CF0", "\u5764\u5BAB"],
  ["\u5764", "\u5151", "\u5730\u6CFD\u4E34", "\u4E34", "\u5764\u5BAB"],
  ["\u5764", "\u79BB", "\u5730\u706B\u660E\u5937", "\u660E\u5937", "\u574E\u5BAB"],
  ["\u5764", "\u9707", "\u5730\u96F7\u590D", "\u590D", "\u5764\u5BAB"],
  ["\u5764", "\u5DFD", "\u5730\u98CE\u5347", "\u5347", "\u9707\u5BAB"],
  ["\u5764", "\u574E", "\u5730\u6C34\u5E08", "\u5E08", "\u574E\u5BAB"],
  ["\u5764", "\u826E", "\u5730\u5C71\u8C26", "\u8C26", "\u5151\u5BAB"],
  ["\u5764", "\u5764", "\u5764\u4E3A\u5730", "\u5764", "\u5764\u5BAB"]
];
var TRIGRAM_BY_NAME = /* @__PURE__ */ new Map();
var TRIGRAM_BY_LINES = /* @__PURE__ */ new Map();
for (const [name, symbol, lines] of TRIGRAM_ROWS) {
  const trigram = { kind: "trigram", name, shortName: name, symbol, lines, palace: null };
  TRIGRAM_BY_NAME.set(name, trigram);
  TRIGRAM_BY_LINES.set(lines, trigram);
}
var HEXAGRAM_BY_LINES = /* @__PURE__ */ new Map();
for (const [upperName, lowerName, name, shortName, palace] of HEXAGRAM_ROWS) {
  const upper = TRIGRAM_BY_NAME.get(upperName);
  const lower = TRIGRAM_BY_NAME.get(lowerName);
  if (!upper || !lower) throw new Error(`\u65E0\u6548\u7684\u4E0A\u4E0B\u5366\uFF1A${upperName}/${lowerName}`);
  const lines = `${lower.lines}${upper.lines}`;
  if (HEXAGRAM_BY_LINES.has(lines)) throw new Error(`\u91CD\u590D\u7684\u516D\u5341\u56DB\u5366\u4F4D\u6A21\u5F0F\uFF1A${lines}`);
  HEXAGRAM_BY_LINES.set(lines, {
    kind: "hexagram",
    name,
    shortName,
    symbol: "",
    lines,
    palace,
    upper,
    lower
  });
}
var TRIGRAMS = Object.freeze([...TRIGRAM_BY_LINES.values()]);
var HEXAGRAMS = Object.freeze([...HEXAGRAM_BY_LINES.values()]);
var ALL_GUA = Object.freeze([...TRIGRAMS, ...HEXAGRAMS]);
var ALIASES = /* @__PURE__ */ new Map();
var LOOKUP = /* @__PURE__ */ new Map();
function guaKey(gua) {
  return `${gua.kind}:${gua.lines}`;
}
function aliasesFor(gua) {
  return gua.kind === "trigram" ? [gua.name, `${gua.name}\u5366`] : [gua.name, gua.shortName, `${gua.name}\u5366`, `${gua.shortName}\u5366`];
}
function normalizeName(value) {
  return value.trim().replace(/\s+/g, "");
}
for (const gua of ALL_GUA) {
  const aliases = [...new Set(aliasesFor(gua).map(normalizeName))];
  ALIASES.set(guaKey(gua), aliases);
  for (const alias of aliases) {
    const matches = LOOKUP.get(alias) ?? [];
    matches.push(gua);
    LOOKUP.set(alias, matches);
  }
}
function isValidGuaLines(lines) {
  return /^[01]{3}$/.test(lines) || /^[01]{6}$/.test(lines);
}
function guaFromLines(lines) {
  if (lines.length === 3) return TRIGRAM_BY_LINES.get(lines) ?? null;
  if (lines.length === 6) return HEXAGRAM_BY_LINES.get(lines) ?? null;
  return null;
}
function toggleGuaLine(lines, index) {
  if (!isValidGuaLines(lines)) throw new Error("\u723B\u6570\u636E\u5FC5\u987B\u662F\u4E09\u4F4D\u6216\u516D\u4F4D\u9634\u9633\u6570\u636E\u3002");
  if (!Number.isInteger(index) || index < 0 || index >= lines.length) {
    throw new RangeError(`\u723B\u4F4D\u8D8A\u754C\uFF1A${index}`);
  }
  const next = lines[index] === "1" ? "0" : "1";
  return `${lines.slice(0, index)}${next}${lines.slice(index + 1)}`;
}
function lineName(index, length) {
  if (!Number.isInteger(index) || !Number.isInteger(length) || index < 0 || index >= length) {
    throw new RangeError("\u65E0\u6548\u7684\u723B\u4F4D\u3002");
  }
  if (index === 0) return "\u521D\u723B";
  if (index === length - 1) return "\u4E0A\u723B";
  switch (index) {
    case 1:
      return "\u4E8C\u723B";
    case 2:
      return "\u4E09\u723B";
    case 3:
      return "\u56DB\u723B";
    case 4:
      return "\u4E94\u723B";
    default:
      throw new RangeError("\u65E0\u6548\u7684\u723B\u4F4D\u3002");
  }
}
function kindName(kind) {
  return kind === "trigram" ? "\u4E09\u723B\u5366" : "\u516D\u723B\u5366";
}
function searchGua(query) {
  return [...LOOKUP.get(normalizeName(query)) ?? []];
}
function suggestGua(query, limit = 12) {
  const normalized = normalizeName(query);
  if (!normalized || limit <= 0) return [];
  const exact = searchGua(normalized);
  const result = [...exact];
  const seen = new Set(result.map(guaKey));
  for (const gua of ALL_GUA) {
    if (seen.has(guaKey(gua))) continue;
    const matches = (ALIASES.get(guaKey(gua)) ?? []).some((alias) => alias.includes(normalized));
    if (!matches) continue;
    result.push(gua);
    seen.add(guaKey(gua));
    if (result.length >= limit) break;
  }
  return result.slice(0, limit);
}

// src/core/block.ts
function createGuaBlock(lines) {
  if (!isValidGuaLines(lines)) throw new Error("\u723B\u6570\u636E\u5FC5\u987B\u662F\u4E09\u4F4D\u6216\u516D\u4F4D\u9634\u9633\u6570\u636E\u3002");
  return { lines, notes: Array.from({ length: lines.length }, () => "") };
}
function toggleBlockLine(block, index) {
  return { ...block, lines: toggleGuaLine(block.lines, index), notes: [...block.notes] };
}
function enableLiuyao(block) {
  if (block.lines.length !== 6) throw new Error("\u53EA\u6709\u516D\u5341\u56DB\u5366\u53EF\u4EE5\u5F00\u542F\u516D\u723B\u624B\u5DE5\u6807\u6CE8\u3002");
  return { ...block, mode: "liuyao", notes: [...block.notes] };
}
function setBlockNote(block, index, text) {
  if (block.mode !== "liuyao") throw new Error("\u8BF7\u5148\u5F00\u542F\u516D\u723B\u624B\u5DE5\u6807\u6CE8\u3002");
  if (!Number.isInteger(index) || index < 0 || index >= block.lines.length) {
    throw new RangeError("\u65E0\u6548\u7684\u723B\u4F4D\u3002");
  }
  const notes = [...block.notes];
  notes[index] = text.trim();
  return { ...block, notes };
}
function serializeBlockSource(block) {
  if (!isValidGuaLines(block.lines)) throw new Error("\u723B\u6570\u636E\u5FC5\u987B\u662F\u4E09\u4F4D\u6216\u516D\u4F4D\u9634\u9633\u6570\u636E\u3002");
  if (block.mode !== "liuyao" && block.notes.some((note) => note.trim() !== "")) {
    throw new Error("\u666E\u901A\u5C55\u793A\u5366\u4E0D\u80FD\u5305\u542B\u516D\u723B\u6807\u6CE8\u3002");
  }
  const rows = [block.lines];
  if (block.mode === "liuyao") rows.push("mode: liuyao");
  for (let index = 0; index < block.lines.length; index += 1) {
    const note = block.notes[index]?.trim() ?? "";
    if (note) rows.push(`${lineName(index, block.lines.length)}: ${note}`);
  }
  return rows.join("\n");
}
function toYiguaMarkdown(block) {
  return `\`\`\`yigua
${serializeBlockSource(block)}
\`\`\``;
}
function withoutOuterBlankRows(source) {
  const rows = source.replace(/\r\n?/g, "\n").split("\n");
  while (rows.length > 0 && rows[0]?.trim() === "") rows.shift();
  while (rows.length > 0 && rows[rows.length - 1]?.trim() === "") rows.pop();
  return rows;
}
function noteIndex(label, length) {
  let index;
  switch (label) {
    case "\u521D\u723B":
      index = 0;
      break;
    case "\u4E8C\u723B":
      index = 1;
      break;
    case "\u4E09\u723B":
      index = 2;
      break;
    case "\u56DB\u723B":
      index = 3;
      break;
    case "\u4E94\u723B":
      index = 4;
      break;
    case "\u4E0A\u723B":
      index = length - 1;
      break;
    default:
      return -1;
  }
  if (index < 0 || index >= length) return -1;
  if (index === length - 1 && label !== "\u4E0A\u723B") return -1;
  return index;
}
function parseBlockSource(source) {
  const rows = withoutOuterBlankRows(source);
  const lines = rows[0]?.trim() ?? "";
  if (!isValidGuaLines(lines)) {
    return { ok: false, error: "\u7B2C\u4E00\u884C\u5FC5\u987B\u662F\u4E09\u4F4D\uFF08\u516B\u5366\uFF09\u6216\u516D\u4F4D\uFF08\u516D\u5341\u56DB\u5366\uFF09\u7684 0/1 \u723B\u6570\u636E\u3002" };
  }
  const notes = Array.from({ length: lines.length }, () => "");
  const seenNotes = /* @__PURE__ */ new Set();
  let mode;
  let hasNoteRow = false;
  for (let rowIndex = 1; rowIndex < rows.length; rowIndex += 1) {
    const row = rows[rowIndex]?.trim() ?? "";
    if (!row) continue;
    const modeMatch = /^mode\s*[:：]\s*(\S+)\s*$/.exec(row);
    if (modeMatch) {
      if (mode) return { ok: false, error: "mode \u5B57\u6BB5\u53EA\u80FD\u51FA\u73B0\u4E00\u6B21\u3002" };
      if (modeMatch[1] !== "liuyao") return { ok: false, error: `\u4E0D\u652F\u6301\u7684 mode\uFF1A${modeMatch[1] ?? ""}` };
      mode = "liuyao";
      continue;
    }
    const noteMatch = /^(初爻|二爻|三爻|四爻|五爻|上爻)\s*[:：](.*)$/.exec(row);
    const label = noteMatch?.[1];
    if (!noteMatch || !label) return { ok: false, error: `\u65E0\u6CD5\u8BC6\u522B\u7684\u5185\u5BB9\uFF1A${row}` };
    const index = noteIndex(label, lines.length);
    if (index < 0) return { ok: false, error: `\u8BE5\u723B\u4F4D\u6807\u7B7E\u4E0D\u9002\u7528\u4E8E\u6B64\u5366\uFF1A${label}` };
    if (seenNotes.has(index)) return { ok: false, error: `\u91CD\u590D\u7684\u723B\u4F4D\u6807\u6CE8\uFF1A${label}` };
    seenNotes.add(index);
    hasNoteRow = true;
    notes[index] = (noteMatch[2] ?? "").trim();
  }
  if (hasNoteRow && mode !== "liuyao") {
    return { ok: false, error: "\u723B\u65C1\u6807\u6CE8\u9700\u8981\u5148\u6DFB\u52A0 mode: liuyao\u3002" };
  }
  return { ok: true, block: { lines, ...mode ? { mode } : {}, notes } };
}
function scanLines(text) {
  const rows = [];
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
function replaceBlockSource(text, hint, expectedSource, nextSource) {
  if (!Number.isInteger(hint.lineStart) || !Number.isInteger(hint.lineEnd)) {
    return { ok: false, error: "\u4EE3\u7801\u5757\u884C\u53F7\u65E0\u6548\u3002" };
  }
  const rows = scanLines(text);
  if (hint.lineStart < 0 || hint.lineEnd >= rows.length || hint.lineEnd < hint.lineStart + 2) {
    return { ok: false, error: "\u4EE3\u7801\u5757\u4F4D\u7F6E\u5DF2\u53D8\u5316\uFF0C\u8BF7\u7B49\u5F85\u7B14\u8BB0\u91CD\u65B0\u6E32\u67D3\u540E\u518D\u8BD5\u3002" };
  }
  const openingRow = rows[hint.lineStart];
  const closingRow = rows[hint.lineEnd];
  if (!openingRow || !closingRow) return { ok: false, error: "\u4EE3\u7801\u5757\u4F4D\u7F6E\u65E0\u6548\u3002" };
  const opening = /^\s{0,3}(`{3,}|~{3,})[ \t]*yigua[ \t]*$/.exec(
    text.slice(openingRow.start, openingRow.contentEnd)
  );
  const closing = /^\s{0,3}(`{3,}|~{3,})[ \t]*$/.exec(
    text.slice(closingRow.start, closingRow.contentEnd)
  );
  const openingFence = opening?.[1];
  const closingFence = closing?.[1];
  if (!openingFence || !closingFence || openingFence[0] !== closingFence[0] || closingFence.length < openingFence.length) {
    return { ok: false, error: "\u76EE\u6807\u4F4D\u7F6E\u5DF2\u4E0D\u662F\u6709\u6548\u7684 yigua \u4EE3\u7801\u5757\uFF0C\u672A\u6267\u884C\u5199\u5165\u3002" };
  }
  const innerRows = rows.slice(hint.lineStart + 1, hint.lineEnd);
  const actualSource = innerRows.map((row) => text.slice(row.start, row.contentEnd)).join("\n");
  if (withoutOuterBlankRows(actualSource).join("\n") !== withoutOuterBlankRows(expectedSource).join("\n")) {
    return { ok: false, error: "\u5366\u8C61\u5185\u5BB9\u5DF2\u5728\u5199\u5165\u524D\u53D1\u751F\u53D8\u5316\uFF0C\u672A\u8986\u76D6\u65B0\u5185\u5BB9\u3002" };
  }
  const parsed = parseBlockSource(nextSource);
  if (!parsed.ok) return { ok: false, error: parsed.error };
  const firstInnerRow = innerRows[0];
  if (!firstInnerRow) return { ok: false, error: "\u4EE3\u7801\u5757\u5185\u5BB9\u4E3A\u7A7A\u3002" };
  const eol = text.slice(openingRow.contentEnd, openingRow.end) || "\n";
  const canonicalNext = serializeBlockSource(parsed.block).split("\n").join(eol);
  return {
    ok: true,
    text: `${text.slice(0, firstInnerRow.start)}${canonicalNext}${eol}${text.slice(closingRow.start)}`
  };
}

// src/ui/gua-renderer.ts
function appendEl(parent, tag, className, text) {
  const element = parent.ownerDocument.createElement(tag);
  if (className) element.className = className;
  if (text !== void 0) element.textContent = text;
  parent.append(element);
  return element;
}
function appendLineGraphic(parent, yang) {
  if (yang) {
    appendEl(parent, "span", "yigua-segment yigua-segment-yang");
    return;
  }
  appendEl(parent, "span", "yigua-segment yigua-segment-yin");
  appendEl(parent, "span", "yigua-segment yigua-segment-yin");
}
function renderGua(container, options) {
  const { block } = options;
  const gua = guaFromLines(block.lines);
  container.replaceChildren();
  container.classList.add("yigua-gua-card");
  container.classList.toggle("is-selected", options.selectedGua === true);
  container.classList.toggle("is-pending", options.pending === true);
  container.classList.toggle("has-notes", block.mode === "liuyao");
  container.setAttribute("aria-busy", String(options.pending === true));
  if (!gua) {
    appendEl(container, "div", "yigua-error", "\u65E0\u6CD5\u8BC6\u522B\u6B64\u5366\u7684\u723B\u6570\u636E\u3002");
    return;
  }
  const header = appendEl(container, "div", "yigua-gua-header");
  if (options.interactive && options.onSelectGua) {
    const title = appendEl(header, "button", "yigua-gua-title yigua-title-button", gua.name);
    title.type = "button";
    title.disabled = options.pending === true;
    title.setAttribute("aria-label", `${gua.name}\uFF0C\u70B9\u51FB\u9009\u4E2D\u6B64\u5366`);
    title.addEventListener("click", options.onSelectGua);
  } else {
    appendEl(header, "div", "yigua-gua-title", gua.name);
  }
  if (gua.kind === "trigram") appendEl(header, "span", "yigua-gua-symbol", gua.symbol);
  if (gua.kind === "hexagram") appendEl(header, "span", "yigua-gua-palace", gua.palace);
  if (block.mode === "liuyao") appendEl(header, "span", "yigua-mode-badge", "\u516D\u723B\xB7\u624B\u5DE5");
  if (gua.kind === "hexagram") {
    appendEl(
      container,
      "div",
      "yigua-trigram-meta",
      `\u4E0A\u5366 ${gua.upper.name} ${gua.upper.symbol} \xB7 \u4E0B\u5366 ${gua.lower.name} ${gua.lower.symbol}`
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
      const action = selected ? `\u5DF2\u9009\u4E2D\uFF0C\u518D\u6B21\u70B9\u51FB\u53D8\u4E3A${yang ? "\u9634\u723B" : "\u9633\u723B"}` : "\u70B9\u51FB\u9009\u4E2D";
      line.setAttribute("aria-label", `${label}\uFF0C${yang ? "\u9633\u723B" : "\u9634\u723B"}\uFF0C${action}`);
      line.title = `${label} \xB7 ${action}`;
      appendLineGraphic(line, yang);
      line.addEventListener("click", () => options.onLineClick?.(index));
    } else {
      const line = appendEl(row, "div", `yigua-line ${yang ? "is-yang" : "is-yin"}`);
      line.setAttribute("aria-label", `${label}\uFF0C${yang ? "\u9633\u723B" : "\u9634\u723B"}`);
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
      input.setAttribute("aria-label", `${label}\u516D\u723B\u624B\u5DE5\u6807\u6CE8`);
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
  if (options.selectedGua && selectedLine !== null && selectedLine !== void 0) {
    const yang = block.lines[selectedLine] === "1";
    appendEl(
      container,
      "div",
      "yigua-selection-hint",
      `\u5DF2\u9009\u4E2D\uFF1A${gua.name} \xB7 ${lineName(selectedLine, block.lines.length)}\uFF08${yang ? "\u9633\u723B" : "\u9634\u723B"}\uFF09\uFF0C\u518D\u6B21\u70B9\u51FB\u5C06\u53D8\u4E3A${yang ? "\u9634\u723B" : "\u9633\u723B"}\u3002`
    );
  } else if (options.selectedGua) {
    appendEl(container, "div", "yigua-selection-hint", `\u5DF2\u9009\u4E2D\uFF1A${gua.name}\u3002\u70B9\u51FB\u67D0\u4E00\u723B\u5C06\u5176\u9009\u4E2D\u3002`);
  }
  if (options.interactive && gua.kind === "hexagram" && block.mode !== "liuyao" && options.onEnableLiuyao) {
    const footer = appendEl(container, "div", "yigua-gua-footer");
    const enable = appendEl(footer, "button", "yigua-enable-liuyao", "\u6DFB\u52A0\u516D\u723B\u6807\u6CE8");
    enable.type = "button";
    enable.disabled = options.pending === true;
    enable.addEventListener("click", options.onEnableLiuyao);
  }
}

// src/app/codeblock.ts
var LiuyaoConfirmModal = class extends import_obsidian.Modal {
  constructor(app, onConfirm) {
    super(app);
    this.onConfirm = onConfirm;
  }
  onOpen() {
    this.titleEl.setText("\u5F00\u542F\u516D\u723B\u624B\u5DE5\u6807\u6CE8\uFF1F");
    this.contentEl.createEl("p", {
      text: "\u5F00\u542F\u540E\u5C06\u5728\u6BCF\u4E00\u723B\u65C1\u663E\u793A\u7A7A\u767D\u6587\u672C\u680F\uFF0C\u53EF\u586B\u5199\u516D\u4EB2\u3001\u516D\u795E\u3001\u5730\u652F\u3001\u4E16\u5E94\u7B49\u5185\u5BB9\u3002\u63D2\u4EF6\u4E0D\u4F1A\u81EA\u52A8\u63A8\u7B97\u6216\u586B\u5199\u8FD9\u4E9B\u4FE1\u606F\u3002"
    });
    const buttons = this.contentEl.createDiv({ cls: "yigua-confirm-buttons" });
    const cancel = buttons.createEl("button", { text: "\u53D6\u6D88" });
    cancel.type = "button";
    cancel.addEventListener("click", () => this.close());
    const confirm = buttons.createEl("button", { text: "\u5F00\u542F\u6807\u6CE8", cls: "mod-cta" });
    confirm.type = "button";
    confirm.addEventListener("click", () => {
      this.close();
      this.onConfirm();
    });
  }
  onClose() {
    this.contentEl.empty();
  }
};
function registerGuaCodeBlock(plugin, writeback) {
  plugin.registerMarkdownCodeBlockProcessor("yigua", (source, el, context) => {
    const child = new import_obsidian.MarkdownRenderChild(el);
    context.addChild(child);
    const parsed = parseBlockSource(source);
    if (!parsed.ok) {
      el.createDiv({ cls: "yigua-error", text: `\u5366\u8C61\u4EE3\u7801\u5757\u9519\u8BEF\uFF1A${parsed.error}` });
      el.createEl("pre", { cls: "yigua-invalid-source", text: source });
      return;
    }
    el.addClass("yigua-codeblock");
    let block = parsed.block;
    let currentSource = source;
    let selectedGua = false;
    let selectedLine = null;
    let pending = false;
    let destroyed = false;
    const clearSelection = () => {
      if (!selectedGua && selectedLine === null) return;
      selectedGua = false;
      selectedLine = null;
      draw();
    };
    const draw = () => {
      if (destroyed) return;
      renderGua(el, {
        block,
        interactive: true,
        selectedGua,
        selectedLine,
        pending,
        onSelectGua: () => {
          if (pending) return;
          selectedGua = true;
          selectedLine = null;
          draw();
        },
        onLineClick: (index) => {
          if (pending) return;
          if (!selectedGua || selectedLine !== index) {
            selectedGua = true;
            selectedLine = index;
            draw();
            return;
          }
          void commit(toggleBlockLine(block, index));
        },
        onNoteChange: (index, text) => {
          if (!pending) void commit(setBlockNote(block, index, text));
        },
        onEnableLiuyao: () => {
          if (pending) return;
          new LiuyaoConfirmModal(plugin.app, () => void commit(enableLiuyao(block))).open();
        }
      });
    };
    const commit = async (nextBlock) => {
      if (pending || destroyed) return;
      const previousSource = currentSource;
      const nextSource = serializeBlockSource(nextBlock);
      pending = true;
      draw();
      try {
        await writeback.enqueue(context, el, previousSource, nextSource);
        if (destroyed) return;
        block = nextBlock;
        currentSource = nextSource;
        selectedGua = false;
        selectedLine = null;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        new import_obsidian.Notice(`\u5366\u8C61\u5199\u56DE\u5931\u8D25\uFF1A${message}`);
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
      if (selectedGua && target && !el.contains(target)) clearSelection();
    });
    child.registerDomEvent(el.ownerDocument, "keydown", (event) => {
      if (event.key === "Escape" && selectedGua) clearSelection();
    });
    draw();
  });
}

// src/app/writeback.ts
var import_obsidian2 = require("obsidian");
var GuaWriteback = class {
  constructor(app) {
    this.app = app;
    this.queues = /* @__PURE__ */ new Map();
  }
  enqueue(context, element, expectedSource, nextSource) {
    const key = context.sourcePath;
    const previous = this.queues.get(key) ?? Promise.resolve();
    const result = previous.catch(() => void 0).then(() => this.replaceNow(context, element, expectedSource, nextSource));
    const settled = result.catch(() => void 0);
    this.queues.set(key, settled);
    void settled.finally(() => {
      if (this.queues.get(key) === settled) this.queues.delete(key);
    });
    return result;
  }
  async replaceNow(context, element, expectedSource, nextSource) {
    const info = context.getSectionInfo(element);
    if (!info) throw new Error("\u65E0\u6CD5\u5B9A\u4F4D\u5366\u8C61\u4EE3\u7801\u5757\uFF0C\u8BF7\u7B49\u5F85\u7B14\u8BB0\u91CD\u65B0\u6E32\u67D3\u540E\u518D\u8BD5\u3002");
    const file = this.app.vault.getAbstractFileByPath(context.sourcePath);
    if (!(file instanceof import_obsidian2.TFile)) throw new Error(`\u627E\u4E0D\u5230\u6E90\u7B14\u8BB0\uFF1A${context.sourcePath}`);
    const hint = { lineStart: info.lineStart, lineEnd: info.lineEnd };
    const markdownViews = this.app.workspace.getLeavesOfType("markdown").map((leaf) => leaf.view).filter((view) => view instanceof import_obsidian2.MarkdownView && view.file?.path === file.path);
    const containingView = markdownViews.find((view) => view.containerEl.contains(element));
    const soleView = markdownViews.length === 1 ? markdownViews[0] : void 0;
    const editorView = containingView ?? soleView;
    if (editorView) {
      const editor = editorView.editor;
      const validated = replaceBlockSource(editor.getValue(), hint, expectedSource, nextSource);
      if (validated.ok) {
        editor.replaceRange(
          `${nextSource}
`,
          { line: hint.lineStart + 1, ch: 0 },
          { line: hint.lineEnd, ch: 0 }
        );
        return;
      }
      if (editorView.getMode() === "source") throw new Error(validated.error);
    }
    let failure;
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
};

// src/ui/GuaView.ts
var import_obsidian3 = require("obsidian");
var VIEW_TYPE_GUA = "shushu-workshop-gua";
var GuaView = class extends import_obsidian3.ItemView {
  constructor(leaf, getMarkdownTarget) {
    super(leaf);
    this.getMarkdownTarget = getMarkdownTarget;
    this.input = null;
    this.candidatesEl = null;
    this.previewEl = null;
    this.insertButton = null;
    this.selected = null;
    this.candidates = [];
  }
  getViewType() {
    return VIEW_TYPE_GUA;
  }
  getDisplayText() {
    return "Shushu Workshop \xB7 \u5366\u8C61";
  }
  getIcon() {
    return "hexagon";
  }
  async onOpen() {
    this.contentEl.empty();
    this.contentEl.addClass("yigua-panel");
    this.contentEl.createEl("h2", { text: "\u5366\u8C61" });
    this.contentEl.createEl("p", {
      cls: "yigua-panel-description",
      text: "\u8F93\u5165\u516B\u5366\u6216\u516D\u5341\u56DB\u5366\u540D\u79F0\uFF0C\u9884\u89C8\u540E\u7531\u60A8\u51B3\u5B9A\u662F\u5426\u63D2\u5165\u3002"
    });
    this.input = this.contentEl.createEl("input", {
      cls: "yigua-search",
      attr: {
        type: "text",
        placeholder: "\u5982\uFF1A\u4E7E\u3001\u5927\u6709\u3001\u706B\u5929\u5927\u6709",
        "aria-label": "\u8F93\u5165\u5366\u540D"
      }
    });
    this.input.addEventListener("input", () => this.updateFromInput());
    this.candidatesEl = this.contentEl.createDiv({ cls: "yigua-candidates" });
    this.previewEl = this.contentEl.createDiv({ cls: "yigua-preview" });
    const footer = this.contentEl.createDiv({ cls: "yigua-panel-footer" });
    this.insertButton = footer.createEl("button", { text: "\u63D2\u5165\u5230\u7B14\u8BB0", cls: "mod-cta" });
    this.insertButton.type = "button";
    this.insertButton.disabled = true;
    this.insertButton.addEventListener("click", () => this.insertIntoMarkdown());
    this.render();
  }
  async onClose() {
    this.selected = null;
    this.candidates = [];
    this.contentEl.empty();
  }
  updateFromInput() {
    const query = this.input?.value ?? "";
    const exact = searchGua(query);
    if (exact.length === 1) {
      this.selected = exact[0] ?? null;
      this.candidates = [];
    } else {
      this.selected = null;
      this.candidates = exact.length > 1 ? exact : suggestGua(query);
    }
    this.render();
  }
  choose(gua) {
    this.selected = gua;
    this.candidates = [];
    if (this.input) this.input.value = gua.name;
    this.render();
  }
  render() {
    if (!this.candidatesEl || !this.previewEl || !this.insertButton) return;
    this.candidatesEl.empty();
    for (const candidate of this.candidates) {
      const button = this.candidatesEl.createEl("button", { cls: "yigua-candidate" });
      button.type = "button";
      const subtitle = candidate.kind === "hexagram" ? `${kindName(candidate.kind)} \xB7 ${candidate.palace}` : `${kindName(candidate.kind)} \xB7 ${candidate.symbol}`;
      button.createEl("span", { cls: "yigua-candidate-name", text: candidate.name });
      button.createEl("span", { cls: "yigua-candidate-meta", text: subtitle });
      button.addEventListener("click", () => this.choose(candidate));
    }
    this.previewEl.empty();
    if (this.selected) {
      renderGua(this.previewEl, { block: createGuaBlock(this.selected.lines), interactive: false });
    } else {
      const query = this.input?.value.trim() ?? "";
      const text = query ? "\u8BF7\u4ECE\u5019\u9009\u4E2D\u660E\u786E\u9009\u62E9\u4E00\u4E2A\u5366\uFF1B\u672A\u9009\u62E9\u524D\u4E0D\u4F1A\u63D2\u5165\u3002" : "\u5366\u8C61\u9884\u89C8\u5C06\u5728\u8FD9\u91CC\u663E\u793A\u3002";
      this.previewEl.createDiv({ cls: "yigua-preview-empty", text });
    }
    this.insertButton.disabled = this.selected === null;
  }
  insertIntoMarkdown() {
    if (!this.selected) return;
    const target = this.getMarkdownTarget();
    if (!target?.file || !target.containerEl.isConnected) {
      new import_obsidian3.Notice("\u8BF7\u5148\u6253\u5F00\u8981\u63D2\u5165\u5366\u8C61\u7684 Markdown \u7B14\u8BB0\u3002");
      return;
    }
    const editor = target.editor;
    const cursor = editor.getCursor();
    const prefix = cursor.ch > 0 ? "\n" : "";
    const markdown = toYiguaMarkdown(createGuaBlock(this.selected.lines));
    editor.replaceSelection(`${prefix}${markdown}
`);
    editor.focus();
    new import_obsidian3.Notice(`\u5DF2\u63D2\u5165\uFF1A${this.selected.name}`);
  }
};

// src/main.ts
var ShushuWorkshopPlugin = class extends import_obsidian4.Plugin {
  constructor() {
    super(...arguments);
    this.lastMarkdownView = null;
  }
  async onload() {
    this.writeback = new GuaWriteback(this.app);
    this.lastMarkdownView = this.app.workspace.getActiveViewOfType(import_obsidian4.MarkdownView);
    this.registerView(VIEW_TYPE_GUA, (leaf) => new GuaView(leaf, () => this.getMarkdownTarget()));
    this.registerEvent(this.app.workspace.on("active-leaf-change", (leaf) => {
      if (leaf?.view instanceof import_obsidian4.MarkdownView) this.lastMarkdownView = leaf.view;
    }));
    registerGuaCodeBlock(this, this.writeback);
    this.addRibbonIcon("hexagon", "Shushu Workshop\uFF1A\u6253\u5F00\u5366\u8C61\u9762\u677F", () => {
      void this.activateGuaView();
    });
    this.addCommand({
      id: "open-gua-panel",
      name: "\u6253\u5F00\u5366\u8C61\u9762\u677F",
      callback: () => void this.activateGuaView()
    });
  }
  onunload() {
    this.app.workspace.detachLeavesOfType(VIEW_TYPE_GUA);
  }
  getMarkdownTarget() {
    if (this.lastMarkdownView?.file && this.lastMarkdownView.containerEl.isConnected) {
      return this.lastMarkdownView;
    }
    const active = this.app.workspace.getActiveViewOfType(import_obsidian4.MarkdownView);
    return active?.file ? active : null;
  }
  async activateGuaView() {
    const existing = this.app.workspace.getLeavesOfType(VIEW_TYPE_GUA)[0];
    if (existing) {
      await this.app.workspace.revealLeaf(existing);
      return;
    }
    const leaf = this.app.workspace.getRightLeaf(false);
    if (!leaf) {
      new import_obsidian4.Notice("\u65E0\u6CD5\u6253\u5F00\u53F3\u4FA7\u5366\u8C61\u9762\u677F\u3002");
      return;
    }
    await leaf.setViewState({ type: VIEW_TYPE_GUA, active: false });
    await this.app.workspace.revealLeaf(leaf);
  }
};
