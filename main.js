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
var import_obsidian8 = require("obsidian");

// src/app/codeblock.ts
var import_obsidian4 = require("obsidian");

// src/core/attrs.ts
var LIU_QIN = ["\u7236\u6BCD", "\u5144\u5F1F", "\u5B50\u5B59", "\u59BB\u8D22", "\u5B98\u9B3C"];
var LIU_SHEN = ["\u9752\u9F99", "\u6731\u96C0", "\u52FE\u9648", "\u87A3\u86C7", "\u767D\u864E", "\u7384\u6B66"];
var DI_ZHI = [
  "\u5B50",
  "\u4E11",
  "\u5BC5",
  "\u536F",
  "\u8FB0",
  "\u5DF3",
  "\u5348",
  "\u672A",
  "\u7533",
  "\u9149",
  "\u620C",
  "\u4EA5"
];
var text = (value) => typeof value === "string" && value.trim() !== "" ? value.trim() : void 0;
function normalizeLineAttr(raw) {
  const record = raw;
  const liuqin = text(record.liuqin);
  const liushen = text(record.liushen);
  const dizhi = text(record.dizhi);
  const fucang = text(record.fucang);
  const nayin = text(record.nayin);
  if (liuqin !== void 0 && !LIU_QIN.includes(liuqin)) return null;
  if (liushen !== void 0 && !LIU_SHEN.includes(liushen)) return null;
  if (dizhi !== void 0 && !DI_ZHI.includes(dizhi)) return null;
  const dong = record.dong === void 0 ? void 0 : record.dong === true;
  return {
    ...liuqin ? { liuqin } : {},
    ...liushen ? { liushen } : {},
    ...dizhi ? { dizhi } : {},
    ...dong !== void 0 ? { dong } : {},
    ...fucang ? { fucang } : {},
    ...nayin ? { nayin } : {}
  };
}
function parseIndexList(value, lineCount) {
  if (value === void 0) return [];
  const parts = Array.isArray(value) ? value : String(value).split(",");
  const result = [];
  for (const part of parts) {
    const n = Number(String(part).trim());
    if (!Number.isInteger(n) || n < 0 || n >= lineCount) return null;
    if (!result.includes(n)) result.push(n);
  }
  return result.sort((a, b) => a - b);
}
function normalizeMeta(raw, lineCount) {
  const record = raw;
  const shi = parseIndexList(record.shi, lineCount);
  const ying = parseIndexList(record.ying, lineCount);
  if (shi === null || ying === null) return null;
  return {
    ...shi.length > 0 ? { shi } : {},
    ...ying.length > 0 ? { ying } : {}
  };
}
function hasLineAttr(attr) {
  return Boolean(attr.liuqin || attr.liushen || attr.dizhi || attr.fucang || attr.nayin || attr.dong !== void 0);
}
var DIZHI_WUXING = {
  \u5B50: "\u6C34",
  \u4E11: "\u571F",
  \u5BC5: "\u6728",
  \u536F: "\u6728",
  \u8FB0: "\u571F",
  \u5DF3: "\u706B",
  \u5348: "\u706B",
  \u672A: "\u571F",
  \u7533: "\u91D1",
  \u9149: "\u91D1",
  \u620C: "\u571F",
  \u4EA5: "\u6C34"
};
function dizhiWuxing(dizhi) {
  return DIZHI_WUXING[dizhi] ?? "";
}
function formatLiuqinNayin(attr) {
  const nayin = attr.nayin ?? (attr.dizhi ? `${attr.dizhi}${dizhiWuxing(attr.dizhi)}` : "");
  return [attr.liuqin, nayin].filter(Boolean).join(" ");
}
var SI_ZHI_KEYS = ["gongli", "nongli", "sizhu", "xunkong"];
function normalizeSiZhi(raw) {
  const record = raw;
  const result = {};
  for (const key of SI_ZHI_KEYS) {
    const value = record[key];
    if (typeof value === "string" && value.trim() !== "") result[key] = value.trim();
  }
  return Object.keys(result).length > 0 ? result : null;
}

// src/core/gua.ts
var TRIGRAM_ROWS = [
  ["\u4E7E", "\u2630", "111", "metal"],
  ["\u5151", "\u2631", "110", "metal"],
  ["\u79BB", "\u2632", "101", "fire"],
  ["\u9707", "\u2633", "100", "wood"],
  ["\u5DFD", "\u2634", "011", "wood"],
  ["\u574E", "\u2635", "010", "water"],
  ["\u826E", "\u2636", "001", "earth"],
  ["\u5764", "\u2637", "000", "earth"]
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
for (const [name, symbol, lines, wuxing] of TRIGRAM_ROWS) {
  const trigram = { kind: "trigram", name, shortName: name, symbol, lines, palace: null, wuxing };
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
var YOU_HUN_NAMES = /* @__PURE__ */ new Set([
  "\u706B\u5730\u664B",
  "\u96F7\u5C71\u5C0F\u8FC7",
  "\u5929\u6C34\u8BBC",
  "\u6CFD\u98CE\u5927\u8FC7",
  "\u5C71\u96F7\u9890",
  "\u5730\u706B\u660E\u5937",
  "\u98CE\u6CFD\u4E2D\u5B5A",
  "\u6C34\u5929\u9700"
]);
function guaXing(gua) {
  if (YOU_HUN_NAMES.has(gua.name)) return "\u6E38\u9B42";
  const palace = gua.palace.slice(0, -1);
  if (gua.upper.name === palace && gua.lower.name === palace) return null;
  if (gua.lower.name === palace) return "\u5F52\u9B42";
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
function bianguaLines(lines, moving) {
  if (!isValidGuaLines(lines)) throw new Error("\u723B\u6570\u636E\u5FC5\u987B\u662F\u4E09\u4F4D\u6216\u516D\u4F4D\u9634\u9633\u6570\u636E\u3002");
  let next = lines;
  for (const index of moving) next = toggleGuaLine(next, index);
  return next;
}
function huguaLines(lines) {
  if (!/^[01]{6}$/.test(lines)) throw new Error("\u4E92\u5366\u9700\u8981\u516D\u5341\u56DB\u5366\uFF08\u516D\u4F4D\u723B\u6570\u636E\uFF09\u3002");
  return lines.slice(1, 4) + lines.slice(2, 5);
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
  return kind === "trigram" ? "\u4E09\u723B\u5366" : "\u516D\u5341\u56DB\u5366";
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

// src/core/yaml.ts
function splitLines(source) {
  const result = [];
  for (const raw of source.replace(/\r\n?/g, "\n").split("\n")) {
    const withoutComment = raw.replace(/#.*$/, "");
    if (withoutComment.trim() === "") continue;
    result.push({
      indent: withoutComment.length - withoutComment.trimStart().length,
      text: withoutComment.trim()
    });
  }
  return result;
}
function parseValue(text2) {
  const value = text2.trim();
  if (value === "") return null;
  if (value.length >= 2 && (value.startsWith('"') && value.endsWith('"') || value.startsWith("'") && value.endsWith("'"))) {
    return value.slice(1, -1);
  }
  if (value === "true") return true;
  if (value === "false") return false;
  if (/^-?\d+$/.test(value)) return Number(value);
  return value;
}
function splitKeyValue(text2) {
  const index = text2.search(/[:：]/);
  if (index < 0) return null;
  const key = text2.slice(0, index).trim();
  if (!key) return null;
  return { key, value: parseValue(text2.slice(index + 1)) };
}
function parseInlineMap(text2) {
  const trimmed = text2.trim();
  if (!trimmed.startsWith("{") || !trimmed.endsWith("}")) return null;
  const body = trimmed.slice(1, -1).trim();
  const result = {};
  if (!body) return result;
  for (const part of body.split(",")) {
    const pair = splitKeyValue(part);
    if (!pair) return null;
    result[pair.key] = pair.value;
  }
  return result;
}
function parseItemList(lines) {
  if (lines.length === 0) return null;
  const blocks = [];
  let current = null;
  let section = "top";
  let yaoItem = null;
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
          const pair2 = splitKeyValue(rest);
          if (!pair2) return null;
          current[pair2.key] = pair2.value;
        }
      }
      continue;
    }
    if (!current) return null;
    if (line.indent === 4 && line.text.startsWith("- ")) {
      if (section !== "yao") return null;
      const list = current.yao ?? [];
      yaoItem = {};
      list.push(yaoItem);
      current.yao = list;
      const rest = line.text.slice(2).trim();
      if (rest) {
        const inline = parseInlineMap(rest);
        if (inline) Object.assign(yaoItem, inline);
        else {
          const pair2 = splitKeyValue(rest);
          if (!pair2) return null;
          yaoItem[pair2.key] = pair2.value;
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
      const meta = current.meta ?? {};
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
function parseYamlDocument(source) {
  const lines = splitLines(source);
  if (lines.length === 0) return null;
  if (lines[0]?.text.startsWith("- ")) {
    const gua2 = parseItemList(lines);
    return gua2 ? { gua: gua2, sizhi: null } : null;
  }
  let gua = null;
  let sizhi = null;
  let section = null;
  let sectionLines = [];
  const flush = () => {
    if (section === "gua") {
      const items = parseItemList(
        sectionLines.map((line) => ({ indent: line.indent - 2, text: line.text }))
      );
      if (!items) return false;
      gua = items;
    } else if (section === "sizhi") {
      const map = {};
      for (const line of sectionLines) {
        if (line.indent !== 2) return false;
        const pair = splitKeyValue(line.text);
        if (!pair) return false;
        map[pair.key] = pair.value;
      }
      sizhi = map;
    }
    return true;
  };
  for (const line of lines) {
    if (line.indent === 0) {
      if (!flush()) return null;
      section = null;
      sectionLines = [];
      const pair = splitKeyValue(line.text);
      if (!pair || pair.value !== null) return null;
      if (pair.key === "gua") section = "gua";
      else if (pair.key === "sizhi") section = "sizhi";
      else return null;
      continue;
    }
    if (!section) return null;
    sectionLines.push(line);
  }
  if (!flush()) return null;
  if (!gua) return null;
  return { gua, sizhi };
}
function quote(value) {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}
function metaEntries(meta) {
  const entries = [];
  if (meta.shi && meta.shi.length > 0) entries.push(["shi", meta.shi.join(",")]);
  if (meta.ying && meta.ying.length > 0) entries.push(["ying", meta.ying.join(",")]);
  return entries;
}
function yaoEntries(attr) {
  const entries = [];
  if (attr.liuqin) entries.push(["liuqin", quote(attr.liuqin)]);
  if (attr.liushen) entries.push(["liushen", quote(attr.liushen)]);
  if (attr.dizhi) entries.push(["dizhi", quote(attr.dizhi)]);
  if (attr.dong !== void 0) entries.push(["dong", String(attr.dong)]);
  if (attr.fucang) entries.push(["fucang", quote(attr.fucang)]);
  if (attr.nayin) entries.push(["nayin", quote(attr.nayin)]);
  return entries;
}
function serializeItemRows(blocks) {
  const rows = [];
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
  return rows;
}
function serializeSiZhiRows(sizhi) {
  const rows = [];
  for (const key of SI_ZHI_KEYS) {
    const value = sizhi[key];
    if (value) rows.push(`  ${key}: ${quote(value)}`);
  }
  return rows;
}
function serializeGroupYaml(blocks, sizhi) {
  if (!sizhi) return serializeItemRows(blocks).join("\n");
  const rows = [];
  const sizhiRows = serializeSiZhiRows(sizhi);
  if (sizhiRows.length > 0) {
    rows.push("sizhi:");
    rows.push(...sizhiRows);
  }
  rows.push("gua:");
  for (const row of serializeItemRows(blocks)) rows.push(`  ${row}`);
  return rows.join("\n");
}

// src/core/block.ts
function createGuaBlock(lines) {
  if (!isValidGuaLines(lines)) throw new Error("\u723B\u6570\u636E\u5FC5\u987B\u662F\u4E09\u4F4D\u6216\u516D\u4F4D\u9634\u9633\u6570\u636E\u3002");
  return { lines, notes: Array.from({ length: lines.length }, () => "") };
}
function toggleBlockLine(block, index) {
  return { ...block, lines: toggleGuaLine(block.lines, index), notes: [...block.notes] };
}
function setGuaMode(block, mode) {
  if (mode === "liuyao" && block.lines.length !== 6) {
    throw new Error("\u53EA\u6709\u516D\u5341\u56DB\u5366\u53EF\u4EE5\u5F00\u542F\u516D\u723B\u624B\u5DE5\u6807\u6CE8\u3002");
  }
  const next = { ...block };
  if (mode) next.mode = mode;
  else delete next.mode;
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
  return next;
}
function setBlockMeta(block, meta) {
  const next = { ...block };
  if (meta) {
    const normalized = normalizeMeta(meta, block.lines.length);
    if (!normalized) throw new Error("\u4E16/\u5E94\u723B\u4F4D\u65E0\u6548\u3002");
    next.meta = normalized;
  } else {
    delete next.meta;
  }
  return next;
}
function setBlockLineAttr(block, index, attr) {
  if (!Number.isInteger(index) || index < 0 || index >= block.lines.length) {
    throw new RangeError("\u65E0\u6548\u7684\u723B\u4F4D\u3002");
  }
  const normalized = normalizeLineAttr(attr);
  if (!normalized) throw new Error("\u516D\u4EB2/\u516D\u795E/\u5730\u652F\u4E0D\u5728\u8BCD\u8868\u5185\u3002");
  const lineAttrs = Array.from(
    { length: block.lines.length },
    (_, lineIndex) => block.lineAttrs?.[lineIndex] ?? {}
  );
  lineAttrs[index] = normalized;
  return { ...block, lineAttrs, notes: [...block.notes] };
}
function toggleDong(block, index) {
  if (!Number.isInteger(index) || index < 0 || index >= block.lines.length) {
    throw new RangeError("\u65E0\u6548\u7684\u723B\u4F4D\u3002");
  }
  const wasDong = block.lineAttrs?.[index]?.dong === true;
  const lineAttrs = Array.from({ length: block.lines.length }, (_, lineIndex) => {
    const next = { ...block.lineAttrs?.[lineIndex] ?? {} };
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
function cycleShiYing(block, index) {
  if (!Number.isInteger(index) || index < 0 || index >= block.lines.length) {
    throw new RangeError("\u65E0\u6548\u7684\u723B\u4F4D\u3002");
  }
  const shi = [...block.meta?.shi ?? []];
  const ying = [...block.meta?.ying ?? []];
  const isShi = shi.includes(index);
  const isYing = ying.includes(index);
  let nextShi = shi;
  let nextYing = ying;
  if (isShi) {
    nextShi = shi.filter((i) => i !== index);
    if (!nextYing.includes(index)) nextYing = [...nextYing, index];
  } else if (isYing) {
    nextYing = ying.filter((i) => i !== index);
  } else {
    if (!nextShi.includes(index)) nextShi = [...nextShi, index];
  }
  nextShi.sort((a, b) => a - b);
  nextYing.sort((a, b) => a - b);
  const meta = {};
  if (nextShi.length > 0) meta.shi = nextShi;
  if (nextYing.length > 0) meta.ying = nextYing;
  return Object.keys(meta).length > 0 ? setBlockMeta(block, meta) : setBlockMeta(block, void 0);
}
function setBlockNote(block, index, text2) {
  if (block.mode !== "liuyao") throw new Error("\u8BF7\u5148\u5F00\u542F\u516D\u723B\u624B\u5DE5\u6807\u6CE8\u3002");
  if (!Number.isInteger(index) || index < 0 || index >= block.lines.length) {
    throw new RangeError("\u65E0\u6548\u7684\u723B\u4F4D\u3002");
  }
  const notes = [...block.notes];
  notes[index] = text2.trim();
  return { ...block, notes };
}
function serializeGroupSource(blocks, sizhi) {
  if (blocks.length === 0) throw new Error("\u4E00\u4E2A\u5366\u8C61\u7EC4\u81F3\u5C11\u9700\u8981\u4E00\u4E2A\u5366\u3002");
  for (const block of blocks) {
    if (!isValidGuaLines(block.lines)) throw new Error("\u723B\u6570\u636E\u5FC5\u987B\u662F\u4E09\u4F4D\u6216\u516D\u4F4D\u9634\u9633\u6570\u636E\u3002");
    if (block.label && /[\r\n]/.test(block.label)) {
      throw new Error("label \u8BF4\u660E\u53EA\u80FD\u662F\u5355\u884C\u6587\u672C\u3002");
    }
  }
  return serializeGroupYaml(blocks, sizhi);
}
function toYiguaMarkdown(block) {
  return `\`\`\`yigua
${serializeGroupSource([block])}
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
  let label;
  let hasLabel = false;
  let hasNoteRow = false;
  for (let rowIndex = 1; rowIndex < rows.length; rowIndex += 1) {
    const row = rows[rowIndex]?.trim() ?? "";
    if (!row) continue;
    const modeMatch = /^mode\s*[:：]\s*(\S+)\s*$/.exec(row);
    if (modeMatch) {
      if (mode) return { ok: false, error: "mode \u5B57\u6BB5\u53EA\u80FD\u51FA\u73B0\u4E00\u6B21\u3002" };
      const value = modeMatch[1];
      if (value !== "liuyao" && value !== "meihua") {
        return { ok: false, error: `\u4E0D\u652F\u6301\u7684 mode\uFF1A${value ?? ""}` };
      }
      mode = value;
      continue;
    }
    const labelMatch = /^label\s*[:：](.*)$/.exec(row);
    if (labelMatch) {
      if (hasLabel) return { ok: false, error: "label \u5B57\u6BB5\u53EA\u80FD\u51FA\u73B0\u4E00\u6B21\u3002" };
      hasLabel = true;
      label = (labelMatch[1] ?? "").trim();
      continue;
    }
    const noteMatch = /^(初爻|二爻|三爻|四爻|五爻|上爻)\s*[:：](.*)$/.exec(row);
    const lineLabel = noteMatch?.[1];
    if (!noteMatch || !lineLabel) return { ok: false, error: `\u65E0\u6CD5\u8BC6\u522B\u7684\u5185\u5BB9\uFF1A${row}` };
    const index = noteIndex(lineLabel, lines.length);
    if (index < 0) return { ok: false, error: `\u8BE5\u723B\u4F4D\u6807\u7B7E\u4E0D\u9002\u7528\u4E8E\u6B64\u5366\uFF1A${lineLabel}` };
    if (seenNotes.has(index)) return { ok: false, error: `\u91CD\u590D\u7684\u723B\u4F4D\u6807\u6CE8\uFF1A${lineLabel}` };
    seenNotes.add(index);
    hasNoteRow = true;
    notes[index] = (noteMatch[2] ?? "").trim();
  }
  if (hasNoteRow && mode !== "liuyao") {
    return { ok: false, error: "\u723B\u65C1\u6807\u6CE8\u9700\u8981\u5148\u6DFB\u52A0 mode: liuyao\u3002" };
  }
  return {
    ok: true,
    block: { lines, ...mode ? { mode } : {}, ...label ? { label } : {}, notes }
  };
}
function parseLegacyGroupSource(rows) {
  const records = [[]];
  for (const row of rows) {
    if (row.trim() === "---") records.push([]);
    else records[records.length - 1]?.push(row);
  }
  const blocks = [];
  for (let index = 0; index < records.length; index += 1) {
    const record = records[index] ?? [];
    if (record.every((row) => row.trim() === "")) {
      return { ok: false, error: `\u7B2C ${index + 1} \u4E2A\u5366\u4E3A\u7A7A\uFF0C\u8BF7\u68C0\u67E5 --- \u5206\u9694\u7B26\u3002` };
    }
    const parsed = parseBlockSource(record.join("\n"));
    if (!parsed.ok) return { ok: false, error: `\u7B2C ${index + 1} \u4E2A\u5366\uFF1A${parsed.error}` };
    blocks.push(parsed.block);
  }
  return { ok: true, blocks };
}
var ALLOWED_BLOCK_KEYS = /* @__PURE__ */ new Set([
  "lines",
  "mode",
  "label",
  "meta",
  "yao",
  "\u521D\u723B",
  "\u4E8C\u723B",
  "\u4E09\u723B",
  "\u56DB\u723B",
  "\u4E94\u723B",
  "\u4E0A\u723B"
]);
function parseYamlGroupSource(source) {
  const doc = parseYamlDocument(source);
  if (!doc) return { ok: false, error: "YAML \u5185\u5BB9\u65E0\u6CD5\u89E3\u6790\u3002" };
  const blocks = [];
  for (let index = 0; index < doc.gua.length; index += 1) {
    const item = doc.gua[index];
    if (!item) continue;
    for (const key of Object.keys(item)) {
      if (!ALLOWED_BLOCK_KEYS.has(key)) {
        return { ok: false, error: `\u7B2C ${index + 1} \u4E2A\u5366\uFF1A\u65E0\u6CD5\u8BC6\u522B\u7684\u5B57\u6BB5\uFF1A${key}` };
      }
    }
    const lines = typeof item.lines === "string" ? item.lines.trim() : "";
    if (!isValidGuaLines(lines)) {
      return { ok: false, error: `\u7B2C ${index + 1} \u4E2A\u5366\uFF1Alines \u5FC5\u987B\u662F\u4E09\u4F4D\u6216\u516D\u4F4D 0/1 \u723B\u6570\u636E\u3002` };
    }
    const modeText = item.mode === void 0 ? void 0 : String(item.mode).trim();
    let mode;
    if (modeText !== void 0) {
      if (modeText !== "liuyao" && modeText !== "meihua") {
        return { ok: false, error: `\u7B2C ${index + 1} \u4E2A\u5366\uFF1A\u4E0D\u652F\u6301\u7684 mode\uFF1A${modeText}` };
      }
      mode = modeText;
    }
    const label = typeof item.label === "string" && item.label.trim() !== "" ? item.label.trim() : void 0;
    const notes = Array.from({ length: lines.length }, () => "");
    for (const key of Object.keys(item)) {
      const notePosition = noteIndex(key, lines.length);
      if (notePosition >= 0 && typeof item[key] === "string") {
        notes[notePosition] = item[key].trim();
      }
    }
    let meta;
    if (item.meta !== void 0) {
      if (typeof item.meta !== "object" || item.meta === null || Array.isArray(item.meta)) {
        return { ok: false, error: `\u7B2C ${index + 1} \u4E2A\u5366\uFF1Ameta \u683C\u5F0F\u65E0\u6548\u3002` };
      }
      const normalized = normalizeMeta(item.meta, lines.length);
      if (!normalized) return { ok: false, error: `\u7B2C ${index + 1} \u4E2A\u5366\uFF1A\u4E16/\u5E94\u723B\u4F4D\u65E0\u6548\u3002` };
      meta = normalized;
    }
    let lineAttrs;
    if (item.yao !== void 0) {
      if (!Array.isArray(item.yao) || item.yao.length !== lines.length) {
        return { ok: false, error: `\u7B2C ${index + 1} \u4E2A\u5366\uFF1Ayao \u6570\u91CF\u5FC5\u987B\u4E0E\u723B\u6570\u4E00\u81F4\u3002` };
      }
      const attrs = [];
      for (const entry of item.yao) {
        if (typeof entry !== "object" || entry === null) {
          return { ok: false, error: `\u7B2C ${index + 1} \u4E2A\u5366\uFF1Ayao \u9879\u683C\u5F0F\u65E0\u6548\u3002` };
        }
        const normalized = normalizeLineAttr(entry);
        if (!normalized) {
          return { ok: false, error: `\u7B2C ${index + 1} \u4E2A\u5366\uFF1A\u516D\u4EB2/\u516D\u795E/\u5730\u652F\u4E0D\u5728\u8BCD\u8868\u5185\u3002` };
        }
        attrs.push(normalized);
      }
      lineAttrs = attrs;
    }
    blocks.push({
      lines,
      ...mode ? { mode } : {},
      ...label ? { label } : {},
      notes,
      ...meta ? { meta } : {},
      ...lineAttrs ? { lineAttrs } : {}
    });
  }
  const sizhi = doc.sizhi ? normalizeSiZhi(doc.sizhi) : null;
  return {
    ok: true,
    blocks,
    ...sizhi ? { sizhi } : {}
  };
}
function parseGroupSource(source) {
  const rows = source.replace(/\r\n?/g, "\n").split("\n");
  const first = rows.find((row) => row.trim() !== "")?.trim() ?? "";
  if (first.startsWith("- ") || /^(sizhi|gua)\s*[:：]/.test(first)) {
    return parseYamlGroupSource(source);
  }
  return parseLegacyGroupSource(rows);
}
function scanLines(text2) {
  const rows = [];
  let start = 0;
  let index = 0;
  while (index < text2.length) {
    const char = text2[index];
    if (char !== "\n" && char !== "\r") {
      index += 1;
      continue;
    }
    const contentEnd = index;
    if (char === "\r" && text2[index + 1] === "\n") index += 1;
    index += 1;
    rows.push({ start, contentEnd, end: index });
    start = index;
  }
  rows.push({ start, contentEnd: text2.length, end: text2.length });
  return rows;
}
function replaceBlockSource(text2, hint, expectedSource, nextSource) {
  if (!Number.isInteger(hint.lineStart) || !Number.isInteger(hint.lineEnd)) {
    return { ok: false, error: "\u4EE3\u7801\u5757\u884C\u53F7\u65E0\u6548\u3002" };
  }
  const rows = scanLines(text2);
  if (hint.lineStart < 0 || hint.lineEnd >= rows.length || hint.lineEnd < hint.lineStart + 2) {
    return { ok: false, error: "\u4EE3\u7801\u5757\u4F4D\u7F6E\u5DF2\u53D8\u5316\uFF0C\u8BF7\u7B49\u5F85\u7B14\u8BB0\u91CD\u65B0\u6E32\u67D3\u540E\u518D\u8BD5\u3002" };
  }
  const openingRow = rows[hint.lineStart];
  const closingRow = rows[hint.lineEnd];
  if (!openingRow || !closingRow) return { ok: false, error: "\u4EE3\u7801\u5757\u4F4D\u7F6E\u65E0\u6548\u3002" };
  const opening = /^\s{0,3}(`{3,}|~{3,})[ \t]*yigua[ \t]*$/.exec(
    text2.slice(openingRow.start, openingRow.contentEnd)
  );
  const closing = /^\s{0,3}(`{3,}|~{3,})[ \t]*$/.exec(
    text2.slice(closingRow.start, closingRow.contentEnd)
  );
  const openingFence = opening?.[1];
  const closingFence = closing?.[1];
  if (!openingFence || !closingFence || openingFence[0] !== closingFence[0] || closingFence.length < openingFence.length) {
    return { ok: false, error: "\u76EE\u6807\u4F4D\u7F6E\u5DF2\u4E0D\u662F\u6709\u6548\u7684 yigua \u4EE3\u7801\u5757\uFF0C\u672A\u6267\u884C\u5199\u5165\u3002" };
  }
  const innerRows = rows.slice(hint.lineStart + 1, hint.lineEnd);
  const actualSource = innerRows.map((row) => text2.slice(row.start, row.contentEnd)).join("\n");
  if (withoutOuterBlankRows(actualSource).join("\n") !== withoutOuterBlankRows(expectedSource).join("\n")) {
    return { ok: false, error: "\u5366\u8C61\u5185\u5BB9\u5DF2\u5728\u5199\u5165\u524D\u53D1\u751F\u53D8\u5316\uFF0C\u672A\u8986\u76D6\u65B0\u5185\u5BB9\u3002" };
  }
  const parsed = parseGroupSource(nextSource);
  if (!parsed.ok) return { ok: false, error: parsed.error };
  const firstInnerRow = innerRows[0];
  if (!firstInnerRow) return { ok: false, error: "\u4EE3\u7801\u5757\u5185\u5BB9\u4E3A\u7A7A\u3002" };
  const eol = text2.slice(openingRow.contentEnd, openingRow.end) || "\n";
  const canonicalNext = serializeGroupSource(parsed.blocks, parsed.sizhi).split("\n").join(eol);
  return {
    ok: true,
    text: `${text2.slice(0, firstInnerRow.start)}${canonicalNext}${eol}${text2.slice(closingRow.start)}`
  };
}
function removeBlockSource(text2, hint, expectedSource) {
  if (!Number.isInteger(hint.lineStart) || !Number.isInteger(hint.lineEnd)) {
    return { ok: false, error: "\u4EE3\u7801\u5757\u884C\u53F7\u65E0\u6548\u3002" };
  }
  const rows = scanLines(text2);
  if (hint.lineStart < 0 || hint.lineEnd >= rows.length || hint.lineEnd < hint.lineStart + 2) {
    return { ok: false, error: "\u4EE3\u7801\u5757\u4F4D\u7F6E\u5DF2\u53D8\u5316\uFF0C\u8BF7\u7B49\u5F85\u7B14\u8BB0\u91CD\u65B0\u6E32\u67D3\u540E\u518D\u8BD5\u3002" };
  }
  const openingRow = rows[hint.lineStart];
  const closingRow = rows[hint.lineEnd];
  if (!openingRow || !closingRow) return { ok: false, error: "\u4EE3\u7801\u5757\u4F4D\u7F6E\u65E0\u6548\u3002" };
  const opening = /^\s{0,3}(`{3,}|~{3,})[ \t]*yigua[ \t]*$/.exec(
    text2.slice(openingRow.start, openingRow.contentEnd)
  );
  const closing = /^\s{0,3}(`{3,}|~{3,})[ \t]*$/.exec(
    text2.slice(closingRow.start, closingRow.contentEnd)
  );
  const openingFence = opening?.[1];
  const closingFence = closing?.[1];
  if (!openingFence || !closingFence || openingFence[0] !== closingFence[0] || closingFence.length < openingFence.length) {
    return { ok: false, error: "\u76EE\u6807\u4F4D\u7F6E\u5DF2\u4E0D\u662F\u6709\u6548\u7684 yigua \u4EE3\u7801\u5757\uFF0C\u672A\u6267\u884C\u5220\u9664\u3002" };
  }
  const innerRows = rows.slice(hint.lineStart + 1, hint.lineEnd);
  const actualSource = innerRows.map((row) => text2.slice(row.start, row.contentEnd)).join("\n");
  if (withoutOuterBlankRows(actualSource).join("\n") !== withoutOuterBlankRows(expectedSource).join("\n")) {
    return { ok: false, error: "\u5366\u8C61\u5185\u5BB9\u5DF2\u5728\u5220\u9664\u524D\u53D1\u751F\u53D8\u5316\uFF0C\u672A\u6267\u884C\u5220\u9664\u3002" };
  }
  return { ok: true, text: `${text2.slice(0, openingRow.start)}${text2.slice(closingRow.end)}` };
}

// src/core/layout.ts
function replaceGroupBlock(group, index, nextBlock) {
  if (!Number.isInteger(index) || index < 0 || index >= group.length) {
    throw new RangeError("\u65E0\u6548\u7684\u5366\u8C61\u7EC4\u5E8F\u53F7\u3002");
  }
  return group.map((block, blockIndex) => blockIndex === index ? nextBlock : block);
}
function insertGroupBlock(group, block, index) {
  const at = index === void 0 ? group.length : index;
  if (!Number.isInteger(at) || at < 0 || at > group.length) {
    throw new RangeError("\u65E0\u6548\u7684\u63D2\u5165\u4F4D\u7F6E\u3002");
  }
  return [...group.slice(0, at), block, ...group.slice(at)];
}
function removeGroupBlock(group, index) {
  if (!Number.isInteger(index) || index < 0 || index >= group.length) {
    throw new RangeError("\u65E0\u6548\u7684\u5366\u8C61\u5E8F\u53F7\u3002");
  }
  if (group.length <= 1) throw new Error("\u4E00\u4E2A\u5366\u8C61\u7EC4\u81F3\u5C11\u4FDD\u7559\u4E00\u4E2A\u5366\u3002");
  return group.filter((_, blockIndex) => blockIndex !== index);
}
function meihuaYongSide(block) {
  if (block.mode !== "meihua") return null;
  const moving = (block.lineAttrs ?? []).findIndex((attr) => attr.dong === true);
  if (moving < 0) return null;
  return moving < 3 ? "lower" : "upper";
}
var DERIVED_LABELS = /* @__PURE__ */ new Set(["\u4E92\u5366", "\u53D8\u5366"]);
function deriveCard(lines, mode, label) {
  return { ...setGuaMode(createGuaBlock(lines), mode), label };
}
function deriveGroupBlock(group, index) {
  const base = group[index];
  if (!base) throw new RangeError("\u65E0\u6548\u7684\u5366\u8C61\u5E8F\u53F7\u3002");
  if (base.lines.length !== 6) throw new Error("\u4EC5\u516D\u5341\u56DB\u5366\u53EF\u4EE5\u6D3E\u751F\u4E92\u5366/\u53D8\u5366\u3002");
  const mode = base.mode;
  if (mode !== "meihua" && mode !== "liuyao") throw new Error("\u8BF7\u5148\u5207\u6362\u4E3A\u6885\u82B1\u6216\u516D\u723B\u6A21\u5F0F\u3002");
  const moving = [];
  base.lineAttrs?.forEach((attr, lineIndex) => {
    if (attr.dong === true) moving.push(lineIndex);
  });
  if (mode === "meihua") moving.splice(1);
  const derived = [];
  if (mode === "meihua") derived.push(deriveCard(huguaLines(base.lines), mode, "\u4E92\u5366"));
  if (mode === "liuyao" && moving.length === 0) {
    throw new Error("\u8BF7\u5148\u5728\u5C5E\u6027\u4E2D\u6807\u8BB0\u52A8\u723B\uFF0C\u518D\u6D3E\u751F\u53D8\u5366\u3002");
  }
  if (moving.length > 0) derived.push(deriveCard(bianguaLines(base.lines, moving), mode, "\u53D8\u5366"));
  let end = index + 1;
  while (end < group.length) {
    const label = group[end]?.label;
    if (!label || !DERIVED_LABELS.has(label)) break;
    end += 1;
  }
  const baseWithLabel = base.label ? base : { ...base, label: "\u672C\u5366" };
  return [...group.slice(0, index), baseWithLabel, ...derived, ...group.slice(end)];
}

// src/ui/gua-renderer.ts
var import_obsidian = require("obsidian");
function hideFucang(block) {
  return block.label === "\u53D8\u5366" || block.label === "\u4E92\u5366";
}
function appendEl(parent, tag, className, text2) {
  const element = parent.ownerDocument.createElement(tag);
  if (className) element.className = className;
  if (text2 !== void 0) element.textContent = text2;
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
function appendTextPicker(parent, values, current, onPick) {
  const btn = appendEl(parent, "button", `yigua-ly-picker${current ? "" : " is-empty"}`, current ?? "\u2014");
  btn.type = "button";
  btn.addEventListener("click", (event) => {
    const menu = new import_obsidian.Menu();
    for (const value of values) {
      menu.addItem((item) => item.setTitle(value).onClick(() => onPick(value)));
    }
    menu.addSeparator();
    menu.addItem((item) => item.setTitle("\u6E05\u7A7A").onClick(() => onPick(void 0)));
    menu.showAtMouseEvent(event);
  });
}
function appendLineButton(parent, options, index, yang, wuxing) {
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
function renderPlainRow(parent, options, index, wuxing, dongMark) {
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
function renderPlainBody(container, options) {
  const { block } = options;
  const body = appendEl(container, "div", "yigua-gua-body");
  if (block.mode === "liuyao") body.classList.add("has-notes");
  for (let index = block.lines.length - 1; index >= 0; index -= 1) {
    renderPlainRow(body, options, index);
  }
}
function renderMeihuaBody(container, options) {
  const { block } = options;
  const gua = guaFromLines(block.lines);
  if (!gua || gua.kind !== "hexagram") {
    renderPlainBody(container, options);
    return;
  }
  const yongSide = meihuaYongSide(block);
  const firstDong = (block.lineAttrs ?? []).findIndex((attr) => attr.dong === true);
  const dongMark = (index) => index === firstDong ? block.lines[index] === "1" ? "O" : "X" : void 0;
  const sides = appendEl(container, "div", "yigua-sides");
  const upper = appendEl(sides, "div", "yigua-side is-upper");
  appendEl(
    upper,
    "span",
    "yigua-side-label",
    yongSide === "upper" ? "\u7528\u5366" : yongSide === "lower" ? "\u4F53\u5366" : ""
  );
  const upperLines = appendEl(upper, "div", "yigua-side-lines");
  for (let index = 5; index >= 3; index -= 1) renderPlainRow(upperLines, options, index, gua.upper.wuxing, dongMark(index));
  const lower = appendEl(sides, "div", "yigua-side is-lower");
  appendEl(
    lower,
    "span",
    "yigua-side-label",
    yongSide === "lower" ? "\u7528\u5366" : yongSide === "upper" ? "\u4F53\u5366" : ""
  );
  const lowerLines = appendEl(lower, "div", "yigua-side-lines");
  for (let index = 2; index >= 0; index -= 1) renderPlainRow(lowerLines, options, index, gua.lower.wuxing, dongMark(index));
}
function renderLiuyaoBody(container, options) {
  const { block } = options;
  const editing = options.interactive === true && options.onLineAttr !== void 0;
  const hide = hideFucang(block);
  const head = appendEl(container, "div", editing ? "yigua-ly-head is-editing" : "yigua-ly-head");
  const titles = editing ? hide ? ["\u516D\u795E", "\u516D\u4EB2", "\u7EB3\u7532", "\u723B\u753B", "\u52A8", "\u4E16\u5E94"] : ["\u516D\u795E", "\u516D\u4EB2", "\u7EB3\u7532", "\u723B\u753B", "\u52A8", "\u4E16\u5E94", "\u4F0F\u795E"] : hide ? ["\u516D\u795E", "\u516D\u4EB2", "\u723B\u753B", "", "\u4E16\u5E94"] : ["\u516D\u795E", "\u516D\u4EB2", "\u723B\u753B", "", "\u4E16\u5E94", "\u4F0F\u795E"];
  for (const title of titles) appendEl(head, "span", "yigua-ly-th", title);
  const body = appendEl(container, "div", "yigua-ly-body");
  for (let index = block.lines.length - 1; index >= 0; index -= 1) {
    const yang = block.lines[index] === "1";
    const attr = block.lineAttrs?.[index];
    const dongMark = attr?.dong === true ? yang ? "O" : "X" : "";
    const row = appendEl(body, "div", editing ? "yigua-ly-row is-editing" : "yigua-ly-row");
    if (editing) {
      appendTextPicker(row, LIU_SHEN, attr?.liushen, (liushen) => options.onLineAttr?.(index, { liushen }));
      appendTextPicker(row, LIU_QIN, attr?.liuqin, (liuqin) => options.onLineAttr?.(index, { liuqin }));
      const nayin = appendEl(row, "input", "yigua-ly-nayin-input");
      nayin.type = "text";
      nayin.value = attr?.nayin ?? "";
      nayin.placeholder = "\u7EB3\u7532";
      nayin.addEventListener("change", () => options.onLineAttr?.(index, { nayin: nayin.value.trim() || void 0 }));
      appendLineButton(row, options, index, yang);
      appendEl(row, "span", "yigua-ly-dong", dongMark);
      const isShi = block.meta?.shi?.includes(index) === true;
      const isYing = block.meta?.ying?.includes(index) === true;
      const label = isShi ? "\u4E16" : isYing ? "\u5E94" : "";
      const btn = appendEl(row, "button", `yigua-shiying-btn${isShi || isYing ? " is-active" : ""}`, label);
      btn.type = "button";
      btn.addEventListener("click", () => options.onShiYing?.(index));
      if (!hide) {
        const fucang = appendEl(row, "input", "yigua-ly-fucang-input");
        fucang.type = "text";
        fucang.value = attr?.fucang ?? "";
        fucang.placeholder = "\u4F0F\u795E";
        fucang.addEventListener("change", () => options.onLineAttr?.(index, { fucang: fucang.value.trim() || void 0 }));
      }
    } else {
      appendEl(row, "span", "yigua-ly-liushen", attr?.liushen ?? "");
      appendEl(row, "span", "yigua-ly-nayin", formatLiuqinNayin(attr ?? {}));
      const line = appendEl(row, "div", `yigua-line ${yang ? "is-yang" : "is-yin"}${attr?.dong ? " is-dong" : ""}`);
      appendLineGraphic(line, yang);
      appendEl(row, "span", "yigua-ly-dong", dongMark);
      const isShi = block.meta?.shi?.includes(index) === true;
      const isYing = block.meta?.ying?.includes(index) === true;
      const shiYing = isShi && isYing ? "\u4E16\u5E94" : isShi ? "\u4E16" : isYing ? "\u5E94" : "";
      appendEl(row, "span", "yigua-ly-shiying", shiYing);
      if (!hide) appendEl(row, "span", "yigua-ly-fucang", attr?.fucang ?? "");
    }
  }
}
function renderFooter(container, options) {
  if (!options.interactive) return;
  const { block } = options;
  const footer = appendEl(container, "div", "yigua-gua-footer");
  if (options.onModeChange) {
    const select = appendEl(footer, "select", "yigua-mode-select");
    const modes = [["", "\u666E\u901A"], ["meihua", "\u6885\u82B1"], ["liuyao", "\u516D\u723B"]];
    for (const [value, text2] of modes) {
      const option = appendEl(select, "option", void 0, text2);
      option.value = value;
      if ((block.mode ?? "") === value) option.selected = true;
    }
    select.addEventListener("change", () => {
      const value = select.value;
      options.onModeChange?.(value === "" ? void 0 : value);
    });
  }
  const canDerive = (block.mode === "meihua" || block.mode === "liuyao") && block.lines.length === 6;
  if (options.onDerive && canDerive) {
    const derive = appendEl(footer, "button", "yigua-action-button", "\u6D3E\u751F");
    derive.type = "button";
    derive.disabled = options.pending === true;
    derive.addEventListener("click", options.onDerive);
  }
  if (options.onRemove) {
    const remove = appendEl(footer, "button", "yigua-action-button is-danger", "\u5220\u9664");
    remove.type = "button";
    remove.disabled = options.pending === true;
    remove.addEventListener("click", options.onRemove);
  }
}
function renderGua(container, options) {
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
    appendEl(container, "div", "yigua-error", "\u65E0\u6CD5\u8BC6\u522B\u6B64\u5366\u7684\u723B\u6570\u636E\u3002");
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
      appendEl(header, "span", "yigua-gua-palace", `\uFF08${gua.palace}\uFF09${xing ?? ""}`);
    } else {
      appendEl(header, "span", "yigua-gua-palace", gua.palace);
    }
  }
  if (block.mode === "liuyao") {
    renderLiuyaoBody(container, options);
  } else if (block.mode === "meihua") {
    renderMeihuaBody(container, options);
  } else {
    renderPlainBody(container, options);
  }
  renderFooter(container, options);
  if (block.label || block.mode === "meihua" || block.mode === "liuyao") {
    appendEl(container, "div", "yigua-gua-label", block.label ?? "");
  }
}

// src/app/layout.ts
function buildCardOptions(block, index, options) {
  return {
    block,
    interactive: options.interactive,
    selectedGua: options.selectedBlock === index,
    selectedLine: options.selectedBlock === index ? options.selectedLine : null,
    pending: options.pending === true || options.pendingBlock === index,
    onSelectGua: options.onSelectBlock ? () => options.onSelectBlock?.(index) : void 0,
    onLineClick: options.onLineClick ? (lineIndex, shiftKey) => options.onLineClick?.(index, lineIndex, shiftKey) : void 0,
    onNoteChange: options.onNoteChange ? (lineIndex, text2) => options.onNoteChange?.(index, lineIndex, text2) : void 0,
    onLineAttr: options.onLineAttr ? (lineIndex, patch) => options.onLineAttr?.(index, lineIndex, patch) : void 0,
    onShiYing: options.onShiYing ? (lineIndex) => options.onShiYing?.(index, lineIndex) : void 0,
    onModeChange: options.onModeChange ? (mode) => options.onModeChange?.(index, mode) : void 0,
    onDerive: options.onDeriveBlock ? () => options.onDeriveBlock?.(index) : void 0,
    onRemove: options.onRemoveBlock ? () => options.onRemoveBlock?.(index) : void 0
  };
}
function appendSiZhiBar(container, group, options) {
  const hasPaiPan = group.some((block) => block.mode === "meihua" || block.mode === "liuyao");
  if (!hasPaiPan) return;
  const sizhi = options.sizhi;
  const has = Boolean(sizhi && (sizhi.gongli || sizhi.nongli || sizhi.sizhu || sizhi.xunkong));
  const editable = options.interactive === true && options.onEditSiZhi !== void 0;
  if (!has && !editable) return;
  const bar = container.createDiv({ cls: "yigua-sizhi-bar" });
  const line1 = [
    sizhi?.gongli ? `\u516C\u5386 ${sizhi.gongli}` : "",
    sizhi?.nongli ? `\u519C\u5386 ${sizhi.nongli}` : ""
  ].filter(Boolean).join(" \xB7 ");
  const line2 = [
    sizhi?.sizhu ? `\u56DB\u67F1 ${sizhi.sizhu}` : "",
    sizhi?.xunkong ? `\u65EC\u7A7A ${sizhi.xunkong}` : ""
  ].filter(Boolean).join(" \xB7 ");
  if (line1) bar.createDiv({ cls: "yigua-sizhi-line", text: line1 });
  if (line2) bar.createDiv({ cls: "yigua-sizhi-line", text: line2 });
  if (!has) bar.createDiv({ cls: "yigua-sizhi-line is-empty", text: "\u56DB\u503C\u672A\u586B\u5199" });
  if (editable) {
    const btn = bar.createEl("button", { cls: "yigua-sizhi-edit", text: has ? "\u7F16\u8F91" : "\u586B\u5199" });
    btn.type = "button";
    btn.addEventListener("click", () => options.onEditSiZhi?.());
  }
}
function renderGuaGroup(container, group, options) {
  container.replaceChildren();
  container.classList.add("yigua-codeblock");
  if (options.interactive && options.onAddBlock) {
    const header = container.createDiv({ cls: "yigua-group-header" });
    const button = header.createEl("button", {
      cls: "yigua-group-add-button",
      text: "\u6DFB\u52A0\u5366\u8C61"
    });
    button.type = "button";
    button.addEventListener("click", () => options.onAddBlock?.());
  }
  appendSiZhiBar(container, group, options);
  const groupEl = container.createDiv({ cls: "yigua-group" });
  groupEl.style.setProperty("--yigua-card-scale", String(options.cardScale ?? 1));
  group.forEach((block, index) => {
    const card = groupEl.createDiv();
    renderGua(card, buildCardOptions(block, index, options));
  });
}

// src/app/picker.ts
var import_obsidian2 = require("obsidian");
var GuaPickerModal = class extends import_obsidian2.Modal {
  constructor(app, onPick) {
    super(app);
    this.onPick = onPick;
    this.input = null;
    this.list = null;
  }
  onOpen() {
    this.titleEl.setText("\u6DFB\u52A0\u5366\u8C61");
    this.contentEl.addClass("yigua-picker");
    this.input = this.contentEl.createEl("input", {
      cls: "yigua-search",
      attr: {
        type: "text",
        placeholder: "\u8F93\u5165\u5366\u540D\uFF0C\u5982\uFF1A\u4E7E\u3001\u5927\u6709\u3001\u706B\u5929\u5927\u6709",
        "aria-label": "\u8F93\u5165\u5366\u540D"
      }
    });
    this.input.addEventListener("input", () => this.renderCandidates());
    this.list = this.contentEl.createDiv({ cls: "yigua-candidates" });
    this.renderCandidates();
  }
  onClose() {
    this.contentEl.empty();
  }
  renderCandidates() {
    if (!this.list) return;
    const query = this.input?.value.trim() ?? "";
    const exact = searchGua(query);
    const candidates = exact.length > 0 ? exact : suggestGua(query);
    this.list.empty();
    if (candidates.length === 0) {
      this.list.createDiv({ cls: "yigua-preview-empty", text: "\u8F93\u5165\u5366\u540D\u4EE5\u641C\u7D22\u3002" });
      return;
    }
    for (const gua of candidates) {
      const button = this.list.createEl("button", { cls: "yigua-candidate" });
      button.type = "button";
      const subtitle = gua.kind === "hexagram" ? `${kindName(gua.kind)} \xB7 ${gua.palace}` : `${kindName(gua.kind)} \xB7 ${gua.symbol}`;
      button.createEl("span", { cls: "yigua-candidate-name", text: gua.name });
      button.createEl("span", { cls: "yigua-candidate-meta", text: subtitle });
      button.addEventListener("click", () => {
        this.onPick(gua);
        this.close();
      });
    }
  }
};

// src/app/sizhi-modal.ts
var import_obsidian3 = require("obsidian");
var FIELDS = [
  ["gongli", "\u516C\u5386", "\u5982 2026-12-08 22:52"],
  ["nongli", "\u519C\u5386", "\u5982 \u4E19\u5348\u5E74\u5341\u6708\u4E09\u5341\u65E5\u4EA5\u65F6"],
  ["sizhu", "\u56DB\u67F1", "\u5982 \u4E19\u5348 \u5E9A\u5B50 \u4E19\u8FB0 \u5DF1\u4EA5"],
  ["xunkong", "\u65EC\u7A7A", "\u5982 \u5BC5\u536F"]
];
var SiZhiModal = class extends import_obsidian3.Modal {
  constructor(app, initial, onSave) {
    super(app);
    this.initial = initial;
    this.onSave = onSave;
    this.inputs = /* @__PURE__ */ new Map();
  }
  onOpen() {
    this.titleEl.setText("\u56DB\u503C");
    for (const [key, label, placeholder] of FIELDS) {
      const row = this.contentEl.createDiv({ cls: "yigua-sizhi-row" });
      row.createEl("label", { text: label, attr: { for: `yigua-sizhi-${key}` } });
      const input = row.createEl("input", {
        cls: "yigua-sizhi-input",
        attr: { type: "text", placeholder, id: `yigua-sizhi-${key}` }
      });
      input.value = this.initial?.[key] ?? "";
      this.inputs.set(key, input);
    }
    const footer = this.contentEl.createDiv({ cls: "yigua-sizhi-buttons" });
    const cancel = footer.createEl("button", { text: "\u53D6\u6D88" });
    cancel.type = "button";
    cancel.addEventListener("click", () => this.close());
    const ok = footer.createEl("button", { text: "\u4FDD\u5B58", cls: "mod-cta" });
    ok.type = "button";
    ok.addEventListener("click", () => {
      const next = {};
      for (const [key] of FIELDS) {
        const value = this.inputs.get(key)?.value.trim() ?? "";
        if (value) next[key] = value;
      }
      const has = Object.keys(next).length > 0;
      this.onSave(has ? next : void 0);
      this.close();
    });
  }
  onClose() {
    this.contentEl.empty();
    this.inputs.clear();
  }
};

// src/app/codeblock.ts
var ConfirmDeleteModal = class extends import_obsidian4.Modal {
  constructor(app, onConfirm) {
    super(app);
    this.onConfirm = onConfirm;
  }
  onOpen() {
    this.titleEl.setText("\u5220\u9664\u5366\u8C61");
    this.contentEl.createEl("p", { text: "\u8FD9\u662F\u7EC4\u5185\u6700\u540E\u4E00\u4E2A\u5366\uFF0C\u5220\u9664\u540E\u5C06\u79FB\u9664\u6574\u4E2A\u5366\u8C61\u4EE3\u7801\u5757\u3002\u662F\u5426\u7EE7\u7EED\uFF1F" });
    const footer = this.contentEl.createDiv({ cls: "yigua-confirm-buttons" });
    const cancel = footer.createEl("button", { text: "\u53D6\u6D88" });
    cancel.type = "button";
    cancel.addEventListener("click", () => this.close());
    const ok = footer.createEl("button", { text: "\u5220\u9664", cls: "mod-warning" });
    ok.type = "button";
    ok.addEventListener("click", () => {
      this.onConfirm();
      this.close();
    });
  }
  onClose() {
    this.contentEl.empty();
  }
};
function registerGuaCodeBlock(plugin, writeback, getCardScale) {
  plugin.registerMarkdownCodeBlockProcessor("yigua", (source, el, context) => {
    const child = new import_obsidian4.MarkdownRenderChild(el);
    context.addChild(child);
    const parsed = parseGroupSource(source);
    if (!parsed.ok) {
      el.createDiv({ cls: "yigua-error", text: `\u5366\u8C61\u4EE3\u7801\u5757\u9519\u8BEF\uFF1A${parsed.error}` });
      el.createEl("pre", { cls: "yigua-invalid-source", text: source });
      return;
    }
    let blocks = parsed.blocks;
    let sizhi = parsed.sizhi;
    let currentSource = source;
    let selectedBlock = null;
    let selectedLine = null;
    let pending = false;
    let destroyed = false;
    const clearSelection = () => {
      if (selectedBlock === null && selectedLine === null) return;
      selectedBlock = null;
      selectedLine = null;
      draw();
    };
    const draw = () => {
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
        onNoteChange: (index, lineIndex, text2) => {
          const target = blocks[index];
          if (target && !pending) {
            void commitGroup(replaceGroupBlock(blocks, index, setBlockNote(target, lineIndex, text2)));
          }
        },
        onAddBlock: () => {
          if (pending) return;
          new GuaPickerModal(plugin.app, (gua) => {
            const mode = blocks.find((block2) => block2.mode)?.mode;
            let block = createGuaBlock(gua.lines);
            if (mode) {
              try {
                block = setGuaMode(block, mode);
              } catch {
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
            const merged = { ...current, ...patch };
            for (const key of Object.keys(merged)) {
              if (merged[key] === void 0) delete merged[key];
            }
            const next = setBlockLineAttr(target, lineIndex, merged);
            void commitGroup(replaceGroupBlock(blocks, index, next));
          } catch (error) {
            new import_obsidian4.Notice(error instanceof Error ? error.message : String(error));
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
            new import_obsidian4.Notice(error instanceof Error ? error.message : String(error));
          }
        },
        onModeChange: (index, mode) => {
          if (pending) return;
          const target = blocks[index];
          if (!target) return;
          try {
            const next = setGuaMode(target, mode);
            void commitGroup(replaceGroupBlock(blocks, index, next));
          } catch (error) {
            new import_obsidian4.Notice(error instanceof Error ? error.message : String(error));
            draw();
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
              new import_obsidian4.Notice("\u672A\u8BBE\u52A8\u723B\uFF0C\u5DF2\u4EC5\u751F\u6210\u4E92\u5366\u3002");
            }
            void commitGroup(next);
          } catch (error) {
            new import_obsidian4.Notice(error instanceof Error ? error.message : String(error));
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
            new import_obsidian4.Notice(error instanceof Error ? error.message : String(error));
          }
        }
      });
    };
    const commitGroup = async (nextBlocks, nextSizhi = sizhi) => {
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
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        new import_obsidian4.Notice(`\u5366\u8C61\u5199\u56DE\u5931\u8D25\uFF1A${message}`);
      } finally {
        if (!destroyed) {
          pending = false;
          draw();
        }
      }
    };
    const removeWholeBlock = async () => {
      if (pending || destroyed) return;
      pending = true;
      try {
        await writeback.remove(context, el, currentSource);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        new import_obsidian4.Notice(`\u5220\u9664\u5931\u8D25\uFF1A${message}`);
      } finally {
        if (!destroyed) pending = false;
      }
    };
    child.register(() => {
      destroyed = true;
    });
    child.registerEvent(
      plugin.app.workspace.on("yigua:settings-changed", () => draw())
    );
    child.registerDomEvent(el.ownerDocument, "pointerdown", (event) => {
      const target = event.target;
      if (selectedBlock !== null && target && !el.contains(target)) clearSelection();
    });
    child.registerDomEvent(el.ownerDocument, "keydown", (event) => {
      if (event.key === "Escape" && selectedBlock !== null) clearSelection();
    });
    draw();
  });
}

// src/app/writeback.ts
var import_obsidian5 = require("obsidian");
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
  async remove(context, element, expectedSource) {
    const key = context.sourcePath;
    const previous = this.queues.get(key) ?? Promise.resolve();
    const result = previous.catch(() => void 0).then(() => this.removeNow(context, element, expectedSource));
    const settled = result.catch(() => void 0);
    this.queues.set(key, settled);
    void settled.finally(() => {
      if (this.queues.get(key) === settled) this.queues.delete(key);
    });
    return result;
  }
  async removeNow(context, element, expectedSource) {
    const info = context.getSectionInfo(element);
    if (!info) throw new Error("\u65E0\u6CD5\u5B9A\u4F4D\u5366\u8C61\u4EE3\u7801\u5757\uFF0C\u8BF7\u7B49\u5F85\u7B14\u8BB0\u91CD\u65B0\u6E32\u67D3\u540E\u518D\u8BD5\u3002");
    const file = this.app.vault.getAbstractFileByPath(context.sourcePath);
    if (!(file instanceof import_obsidian5.TFile)) throw new Error(`\u627E\u4E0D\u5230\u6E90\u7B14\u8BB0\uFF1A${context.sourcePath}`);
    const hint = { lineStart: info.lineStart, lineEnd: info.lineEnd };
    const markdownViews = this.app.workspace.getLeavesOfType("markdown").map((leaf) => leaf.view).filter((view) => view instanceof import_obsidian5.MarkdownView && view.file?.path === file.path);
    const containingView = markdownViews.find((view) => view.containerEl.contains(element));
    const soleView = markdownViews.length === 1 ? markdownViews[0] : void 0;
    const editorView = containingView ?? soleView;
    if (editorView) {
      const editor = editorView.editor;
      const validated = removeBlockSource(editor.getValue(), hint, expectedSource);
      if (validated.ok) {
        editor.replaceRange(
          "",
          { line: hint.lineStart, ch: 0 },
          { line: hint.lineEnd + 1, ch: 0 }
        );
        return;
      }
      if (editorView.getMode() === "source") throw new Error(validated.error);
    }
    let failure;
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
  async replaceNow(context, element, expectedSource, nextSource) {
    const info = context.getSectionInfo(element);
    if (!info) throw new Error("\u65E0\u6CD5\u5B9A\u4F4D\u5366\u8C61\u4EE3\u7801\u5757\uFF0C\u8BF7\u7B49\u5F85\u7B14\u8BB0\u91CD\u65B0\u6E32\u67D3\u540E\u518D\u8BD5\u3002");
    const file = this.app.vault.getAbstractFileByPath(context.sourcePath);
    if (!(file instanceof import_obsidian5.TFile)) throw new Error(`\u627E\u4E0D\u5230\u6E90\u7B14\u8BB0\uFF1A${context.sourcePath}`);
    const hint = { lineStart: info.lineStart, lineEnd: info.lineEnd };
    const markdownViews = this.app.workspace.getLeavesOfType("markdown").map((leaf) => leaf.view).filter((view) => view instanceof import_obsidian5.MarkdownView && view.file?.path === file.path);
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
var import_obsidian6 = require("obsidian");
var VIEW_TYPE_GUA = "shushu-workshop-gua";
var GuaView = class extends import_obsidian6.ItemView {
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
      const text2 = query ? "\u8BF7\u4ECE\u5019\u9009\u4E2D\u660E\u786E\u9009\u62E9\u4E00\u4E2A\u5366\uFF1B\u672A\u9009\u62E9\u524D\u4E0D\u4F1A\u63D2\u5165\u3002" : "\u5366\u8C61\u9884\u89C8\u5C06\u5728\u8FD9\u91CC\u663E\u793A\u3002";
      this.previewEl.createDiv({ cls: "yigua-preview-empty", text: text2 });
    }
    this.insertButton.disabled = this.selected === null;
  }
  insertIntoMarkdown() {
    if (!this.selected) return;
    const target = this.getMarkdownTarget();
    if (!target?.file || !target.containerEl.isConnected) {
      new import_obsidian6.Notice("\u8BF7\u5148\u6253\u5F00\u8981\u63D2\u5165\u5366\u8C61\u7684 Markdown \u7B14\u8BB0\u3002");
      return;
    }
    const editor = target.editor;
    const cursor = editor.getCursor();
    const prefix = cursor.ch > 0 ? "\n" : "";
    const markdown = toYiguaMarkdown(createGuaBlock(this.selected.lines));
    editor.replaceSelection(`${prefix}${markdown}
`);
    editor.focus();
    new import_obsidian6.Notice(`\u5DF2\u63D2\u5165\uFF1A${this.selected.name}`);
  }
};

// src/app/settings.ts
var import_obsidian7 = require("obsidian");

// src/core/settings.ts
var MIN_CARD_SCALE = 0.5;
var MAX_CARD_SCALE = 1.5;
var DEFAULT_CARD_SCALE = 1;
function normalizeCardScale(value) {
  const scale = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(scale)) return DEFAULT_CARD_SCALE;
  const rounded = Math.round(scale * 100) / 100;
  return Math.min(MAX_CARD_SCALE, Math.max(MIN_CARD_SCALE, rounded));
}

// src/app/settings.ts
var DEFAULT_SETTINGS = {
  cardScale: DEFAULT_CARD_SCALE
};
var ShushuWorkshopSettingTab = class extends import_obsidian7.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "\u5366\u8C61\u5361\u7247" });
    const scale = normalizeCardScale(this.plugin.settings.cardScale);
    const valueEl = containerEl.createDiv({ text: `${scale.toFixed(2)}\xD7` });
    new import_obsidian7.Setting(containerEl).setName("\u5361\u7247\u7F29\u653E").setDesc("\u8C03\u8282\u5366\u8C61\u5361\u7247\u7684\u6574\u4F53\u5927\u5C0F\uFF1B\u8C03\u5C0F\u540E\u53EF\u5728\u4E00\u6392\u5185\u5E76\u6392\u66F4\u591A\u5366\uFF08\u5982 0.7 \u5DE6\u53F3\u7EA6\u4E00\u6392 8 \u4E2A\uFF09\u3002").addSlider((slider) => {
      slider.setLimits(MIN_CARD_SCALE, MAX_CARD_SCALE, 0.05).setValue(scale).setDynamicTooltip().onChange(async (next) => {
        const normalized = normalizeCardScale(next);
        this.plugin.settings.cardScale = normalized;
        valueEl.setText(`${normalized.toFixed(2)}\xD7`);
        await this.plugin.saveSettings();
      });
    });
  }
};

// src/main.ts
var ShushuWorkshopPlugin = class extends import_obsidian8.Plugin {
  constructor() {
    super(...arguments);
    this.lastMarkdownView = null;
    this.settings = { ...DEFAULT_SETTINGS };
  }
  async onload() {
    Object.assign(this.settings, await this.loadData());
    this.writeback = new GuaWriteback(this.app);
    this.lastMarkdownView = this.app.workspace.getActiveViewOfType(import_obsidian8.MarkdownView);
    this.registerView(VIEW_TYPE_GUA, (leaf) => new GuaView(leaf, () => this.getMarkdownTarget()));
    this.registerEvent(this.app.workspace.on("active-leaf-change", (leaf) => {
      if (leaf?.view instanceof import_obsidian8.MarkdownView) this.lastMarkdownView = leaf.view;
    }));
    registerGuaCodeBlock(this, this.writeback, () => this.settings.cardScale);
    this.addSettingTab(new ShushuWorkshopSettingTab(this.app, this));
    this.addRibbonIcon("hexagon", "Shushu Workshop\uFF1A\u6253\u5F00\u5366\u8C61\u9762\u677F", () => {
      void this.activateGuaView();
    });
    this.addCommand({
      id: "open-gua-panel",
      name: "\u6253\u5F00\u5366\u8C61\u9762\u677F",
      callback: () => void this.activateGuaView()
    });
  }
  async saveSettings() {
    await this.saveData(this.settings);
    this.app.workspace.trigger("yigua:settings-changed");
  }
  onunload() {
    this.app.workspace.detachLeavesOfType(VIEW_TYPE_GUA);
  }
  getMarkdownTarget() {
    if (this.lastMarkdownView?.file && this.lastMarkdownView.containerEl.isConnected) {
      return this.lastMarkdownView;
    }
    const active = this.app.workspace.getActiveViewOfType(import_obsidian8.MarkdownView);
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
      new import_obsidian8.Notice("\u65E0\u6CD5\u6253\u5F00\u53F3\u4FA7\u5366\u8C61\u9762\u677F\u3002");
      return;
    }
    await leaf.setViewState({ type: VIEW_TYPE_GUA, active: false });
    await this.app.workspace.revealLeaf(leaf);
  }
};
