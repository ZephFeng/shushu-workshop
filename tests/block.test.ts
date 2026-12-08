import { describe, expect, it } from "vitest";
import {
  createGuaBlock,
  cycleShiYing,
  enableLiuyao,
  parseBlockSource,
  parseGroupSource,
  removeBlockSource,
  replaceBlockSource,
  serializeBlockSource,
  serializeGroupSource,
  setBlockLineAttr,
  setBlockMeta,
  setBlockNote,
  setGuaMode,
  toYiguaMarkdown,
  toggleBlockLine,
  toggleDong,
} from "../src/core/block";

describe("卦象代码块", () => {
  it("默认序列化为 YAML 单卦", () => {
    const block = createGuaBlock("111101");
    expect(serializeBlockSource(block)).toBe('- lines: "111101"');
    expect(toYiguaMarkdown(block)).toBe('```yigua\n- lines: "111101"\n```');
    expect(parseGroupSource('- lines: "111101"')).toEqual({ ok: true, blocks: [block] });
  });

  it("六爻模式只序列化非空标注", () => {
    let block = enableLiuyao(createGuaBlock("111101"));
    expect(serializeBlockSource(block)).toBe('- lines: "111101"\n  mode: liuyao');
    block = setBlockNote(block, 0, " 初爻文字 ");
    block = setBlockNote(block, 5, "上爻：文字");
    const source = '- lines: "111101"\n  mode: liuyao\n  初爻: "初爻文字"\n  上爻: "上爻：文字"';
    expect(serializeBlockSource(block)).toBe(source);
    expect(parseGroupSource(source)).toEqual({ ok: true, blocks: [block] });
  });

  it("旧格式仍可读，编辑后迁移为 YAML", () => {
    const legacy = "111101\nmode: liuyao\n初爻: 旧标注";
    const parsed = parseGroupSource(legacy);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.blocks[0]?.mode).toBe("liuyao");
      expect(parsed.blocks[0]?.notes[0]).toBe("旧标注");
    }
    const migrated = serializeGroupSource(parsed.ok ? parsed.blocks : []);
    expect(migrated).toBe('- lines: "111101"\n  mode: liuyao\n  初爻: "旧标注"');
  });

  it("多卦 YAML 往返并保留 label", () => {
    const blocks = [
      { ...createGuaBlock("111110"), label: "本卦" },
      { ...createGuaBlock("111101"), label: "变卦" },
    ];
    const source = '- lines: "111110"\n  label: "本卦"\n- lines: "111101"\n  label: "变卦"';
    expect(serializeGroupSource(blocks)).toBe(source);
    expect(parseGroupSource(source)).toEqual({ ok: true, blocks });
  });

  it("变爻不改变模式与各爻位文字", () => {
    const original = setBlockNote(enableLiuyao(createGuaBlock("111111")), 5, "保留这段文字");
    const changed = toggleBlockLine(original, 5);
    expect(changed.lines).toBe("111110");
    expect(changed.mode).toBe("liuyao");
    expect(changed.notes[5]).toBe("保留这段文字");
  });

  it("属性面板字段：世应、六亲、六神、地支、动爻", () => {
    let block = setBlockMeta(createGuaBlock("111101"), { shi: [5], ying: [2] });
    block = setBlockLineAttr(block, 0, {
      liuqin: "父母",
      liushen: "青龙",
      dizhi: "寅",
      dong: true,
    });
    const source = serializeBlockSource(block);
    expect(source).toContain("meta:");
    expect(source).toContain("shi: 5");
    expect(source).toContain("ying: 2");
    expect(source).toContain("yao:");
    expect(source).toContain("liuqin: \"父母\"");
    expect(source).toContain("liushen: \"青龙\"");
    expect(source).toContain("dizhi: \"寅\"");
    expect(source).toContain("dong: true");
    const parsed = parseGroupSource(source);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.blocks[0]?.meta?.shi).toEqual([5]);
      expect(parsed.blocks[0]?.lineAttrs?.[0]?.liuqin).toBe("父母");
      expect(parsed.blocks[0]?.lineAttrs?.[0]?.dong).toBe(true);
    }
  });

  it("拒绝词表外的属性与无效世应", () => {
    expect(() => setBlockLineAttr(createGuaBlock("111101"), 0, { liuqin: "不存在" })).toThrow();
    expect(() => setBlockMeta(createGuaBlock("111101"), { shi: [6] })).toThrow();
    expect(() => setGuaMode(createGuaBlock("111"), "liuyao")).toThrow();
  });

  it("支持中文冒号、外围空行和 CRLF 解析", () => {
    const result = parseBlockSource("\r\n111111\r\nmode：liuyao\r\n初爻：文字\r\n");
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.block.notes[0]).toBe("文字");
  });

  it.each([
    "",
    "12a",
    "1111",
    "111111\nmode: other",
    "111111\n初爻: 缺少模式",
    "111111\nmode: liuyao\n初爻: 一\n初爻: 二",
    "111\nmode: liuyao\n三爻: 三爻顶部应称上爻",
    "111111\nunknown: value",
    '- lines: "111111"\n  yao:\n    - liuqin: "不存在"',
    '- lines: "111111"\n  meta:\n    shi: 9',
  ])("拒绝无效内容：%s", (source) => {
    expect(parseGroupSource(source).ok).toBe(false);
  });
});

describe("局部写回", () => {
  it("两个相同卦只替换指定位置", () => {
    const text = [
      "# 标题",
      "```yigua",
      "- lines: \"111111\"",
      "```",
      "中间内容",
      "```yigua",
      "- lines: \"111111\"",
      "```",
      "结尾",
    ].join("\n");
    const result = replaceBlockSource(
      text,
      { lineStart: 5, lineEnd: 7 },
      '- lines: "111111"',
      '- lines: "111110"',
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const rows = result.text.split("\n");
    expect(rows[2]).toBe('- lines: "111111"');
    expect(rows[6]).toBe('- lines: "111110"');
    expect(rows[0]).toBe("# 标题");
    expect(rows[4]).toBe("中间内容");
    expect(rows[8]).toBe("结尾");
  });

  it("旧格式写回时迁移为 YAML 且只改变目标块", () => {
    const text = "前文\r\n```yigua\r\n111111\r\n```\r\n后文";
    const next = '- lines: "111110"\n  mode: liuyao\n  上爻: "标注"';
    const result = replaceBlockSource(text, { lineStart: 1, lineEnd: 3 }, "111111", next);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.text).toBe(
      "前文\r\n```yigua\r\n- lines: \"111110\"\r\n  mode: liuyao\r\n  上爻: \"标注\"\r\n```\r\n后文",
    );
  });

  it("LF 文档保持 LF 与末尾换行", () => {
    const text = "```yigua\n111\n```\n";
    const result = replaceBlockSource(
      text,
      { lineStart: 0, lineEnd: 2 },
      "111",
      '- lines: "110"',
    );
    expect(result).toEqual({ ok: true, text: '```yigua\n- lines: "110"\n```\n' });
  });

  it("位置移动后拒绝写入，不搜索另一个相同块", () => {
    const text = "新增一行\n```yigua\n111111\n```";
    const result = replaceBlockSource(text, { lineStart: 0, lineEnd: 2 }, "111111", "111110");
    expect(result.ok).toBe(false);
    expect(text).toBe("新增一行\n```yigua\n111111\n```");
  });

  it("原内容冲突时返回原文", () => {
    const text = "```yigua\n111111\n```";
    const result = replaceBlockSource(text, { lineStart: 0, lineEnd: 2 }, "000000", "111110");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("变化");
  });

  it("错误围栏、越界与非法新内容均失败关闭", () => {
    expect(replaceBlockSource("```markdown\n111111\n```", { lineStart: 0, lineEnd: 2 }, "111111", "111110").ok).toBe(false);
    expect(replaceBlockSource("```yigua\n111111\n```", { lineStart: 4, lineEnd: 6 }, "111111", "111110").ok).toBe(false);
    expect(replaceBlockSource("```yigua\n111111\n```", { lineStart: 0, lineEnd: 2 }, "111111", "invalid").ok).toBe(false);
  });

  it("伏藏字段往返保留", () => {
    let block = enableLiuyao(createGuaBlock("111101"));
    block = setBlockLineAttr(block, 0, { liuqin: "妻财", dizhi: "子", fucang: "妻财子水" });
    const source = serializeBlockSource(block);
    expect(source).toContain('fucang: "妻财子水"');
    const parsed = parseGroupSource(source);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.blocks[0]?.lineAttrs?.[0]?.fucang).toBe("妻财子水");
  });

  it("纳甲字段往返保留", () => {
    let block = enableLiuyao(createGuaBlock("111101"));
    block = setBlockLineAttr(block, 0, { liuqin: "父母", nayin: "甲子水" });
    const source = serializeBlockSource(block);
    expect(source).toContain('nayin: "甲子水"');
    const parsed = parseGroupSource(source);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.blocks[0]?.lineAttrs?.[0]?.nayin).toBe("甲子水");
  });
});

describe("删除整个代码块", () => {
  it("校验通过后移除整个块（含围栏）", () => {
    const text = "前文\n```yigua\n- lines: \"111111\"\n```\n后文";
    const result = removeBlockSource(text, { lineStart: 1, lineEnd: 3 }, '- lines: "111111"');
    expect(result).toEqual({ ok: true, text: "前文\n后文" });
  });

  it("内容变化或位置无效时拒绝删除", () => {
    const text = "```yigua\n- lines: \"111111\"\n```";
    expect(removeBlockSource(text, { lineStart: 0, lineEnd: 2 }, '- lines: "111110"').ok).toBe(false);
    expect(removeBlockSource(text, { lineStart: 4, lineEnd: 6 }, '- lines: "111111"').ok).toBe(false);
  });
});

describe("动爻切换", () => {
  it("梅花设动爻并保持单动（设新清旧）", () => {
    let block = setGuaMode(createGuaBlock("111101"), "meihua");
    block = toggleDong(block, 2);
    expect(block.lineAttrs?.[2]?.dong).toBe(true);
    block = toggleDong(block, 4);
    expect(block.lineAttrs?.[4]?.dong).toBe(true);
    expect(block.lineAttrs?.[2]?.dong).toBeUndefined();
  });

  it("梅花再点同一爻取消动爻", () => {
    let block = setGuaMode(createGuaBlock("111101"), "meihua");
    block = toggleDong(block, 2);
    block = toggleDong(block, 2);
    expect(block.lineAttrs?.[2]?.dong).toBeUndefined();
  });

  it("六爻各爻独立切换", () => {
    let block = enableLiuyao(createGuaBlock("111101"));
    block = toggleDong(block, 2);
    block = toggleDong(block, 4);
    expect(block.lineAttrs?.[2]?.dong).toBe(true);
    expect(block.lineAttrs?.[4]?.dong).toBe(true);
    block = toggleDong(block, 2);
    expect(block.lineAttrs?.[2]?.dong).toBeUndefined();
    expect(block.lineAttrs?.[4]?.dong).toBe(true);
  });

  it("动爻可序列化往返", () => {
    let block = setGuaMode(createGuaBlock("111101"), "meihua");
    block = toggleDong(block, 2);
    const parsed = parseGroupSource(serializeGroupSource([block]));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.blocks[0]?.lineAttrs?.[2]?.dong).toBe(true);
  });

  it("切到梅花时规范为单动爻（保留最低爻位）", () => {
    let block = enableLiuyao(createGuaBlock("111101"));
    block = toggleDong(block, 1);
    block = toggleDong(block, 4);
    expect(block.lineAttrs?.[1]?.dong).toBe(true);
    expect(block.lineAttrs?.[4]?.dong).toBe(true);
    const meihua = setGuaMode(block, "meihua");
    expect(meihua.lineAttrs?.[1]?.dong).toBe(true);
    expect(meihua.lineAttrs?.[4]?.dong).toBeUndefined();
  });
});

describe("世应循环", () => {
  it("空→世→应→空", () => {
    let block = enableLiuyao(createGuaBlock("111101"));
    block = cycleShiYing(block, 2);
    expect(block.meta?.shi).toEqual([2]);
    block = cycleShiYing(block, 2);
    expect(block.meta?.shi).toBeUndefined();
    expect(block.meta?.ying).toEqual([2]);
    block = cycleShiYing(block, 2);
    expect(block.meta?.shi).toBeUndefined();
    expect(block.meta?.ying).toBeUndefined();
  });

  it("各爻独立、互不冲突（可同时存在多个世/应）", () => {
    let block = enableLiuyao(createGuaBlock("111101"));
    block = cycleShiYing(block, 2);
    block = cycleShiYing(block, 4);
    expect(block.meta?.shi).toEqual([2, 4]); // 不顶替
    block = cycleShiYing(block, 4);
    expect(block.meta?.ying).toEqual([4]);
    expect(block.meta?.shi).toEqual([2]);
  });

  it("多位置世应序列化往返", () => {
    let block = enableLiuyao(createGuaBlock("111101"));
    block = cycleShiYing(block, 2);
    block = cycleShiYing(block, 4);
    const source = serializeGroupSource([block]);
    expect(source).toContain("shi: 2,4");
    const parsed = parseGroupSource(source);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) expect(parsed.blocks[0]?.meta?.shi).toEqual([2, 4]);
  });
});

describe("组级四值", () => {
  const sizhi = {
    gongli: "2026-12-08 22:52",
    nongli: "丙午年十月三十日亥时",
    sizhu: "丙午 庚子 丙辰 己亥",
    xunkong: "寅卯",
  };

  it("顶层 sizhi + gua 往返保留", () => {
    const block = setBlockLineAttr(enableLiuyao(createGuaBlock("111101")), 0, {
      liuqin: "妻财",
      fucang: "妻财子水",
    });
    const source = serializeGroupSource([block], sizhi);
    expect(source).toContain("sizhi:");
    expect(source).toContain('gongli: "2026-12-08 22:52"');
    expect(source).toContain("gua:");
    const parsed = parseGroupSource(source);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.sizhi).toEqual(sizhi);
      expect(parsed.blocks[0]?.lineAttrs?.[0]?.fucang).toBe("妻财子水");
    }
  });

  it("无四值时仍为旧列表格式且解析不带 sizhi 键", () => {
    const block = createGuaBlock("111101");
    expect(serializeGroupSource([block])).toBe('- lines: "111101"');
    expect(parseGroupSource('- lines: "111101"')).toEqual({ ok: true, blocks: [block] });
  });

  it("写回时保留四值", () => {
    const expected = serializeGroupSource([createGuaBlock("111111")], { sizhu: sizhi.sizhu });
    const next = serializeGroupSource([createGuaBlock("111110")], { sizhu: sizhi.sizhu });
    const text = "```yigua\n" + expected + "\n```";
    const result = replaceBlockSource(
      text,
      { lineStart: 0, lineEnd: expected.split("\n").length + 1 },
      expected,
      next,
    );
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.text).toContain("sizhi:");
  });
});
