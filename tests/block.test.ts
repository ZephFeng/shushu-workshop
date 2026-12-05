import { describe, expect, it } from "vitest";
import {
  createGuaBlock,
  enableLiuyao,
  parseBlockSource,
  replaceBlockSource,
  serializeBlockSource,
  setBlockNote,
  toYiguaMarkdown,
  toggleBlockLine,
} from "../src/core/block";

describe("卦象代码块", () => {
  it("默认仅保存爻数据，不产生空文本", () => {
    const block = createGuaBlock("111101");
    expect(serializeBlockSource(block)).toBe("111101");
    expect(toYiguaMarkdown(block)).toBe("```yigua\n111101\n```");
    expect(parseBlockSource("111101")).toEqual({ ok: true, block });
  });

  it("六爻模式只序列化非空标注", () => {
    let block = enableLiuyao(createGuaBlock("111101"));
    expect(serializeBlockSource(block)).toBe("111101\nmode: liuyao");
    block = setBlockNote(block, 0, " 初爻文字 ");
    block = setBlockNote(block, 5, "上爻：文字");
    const source = "111101\nmode: liuyao\n初爻: 初爻文字\n上爻: 上爻：文字";
    expect(serializeBlockSource(block)).toBe(source);
    expect(parseBlockSource(source)).toEqual({ ok: true, block });
  });

  it("变爻不改变模式与各爻位文字", () => {
    const original = setBlockNote(enableLiuyao(createGuaBlock("111111")), 5, "保留这段文字");
    const changed = toggleBlockLine(original, 5);
    expect(changed.lines).toBe("111110");
    expect(changed.mode).toBe("liuyao");
    expect(changed.notes[5]).toBe("保留这段文字");
  });

  it("三爻标注使用初、二、上爻", () => {
    const block = setBlockNote(enableForTrigram(), 1, "中爻文字");
    expect(serializeBlockSource(block)).toBe("111\nmode: liuyao\n二爻: 中爻文字");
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
  ])("拒绝无效内容：%s", (source) => {
    expect(parseBlockSource(source).ok).toBe(false);
  });

  it("只有六十四卦能开启六爻标注", () => {
    expect(() => enableLiuyao(createGuaBlock("111"))).toThrow();
  });
});

// The production UI only offers liuyao on hexagrams. This fixture exercises the
// parser/serializer's three-line note labels without changing that UI rule.
function enableForTrigram() {
  return { ...createGuaBlock("111"), mode: "liuyao" as const };
}

describe("局部写回", () => {
  it("两个相同卦只替换指定位置", () => {
    const text = [
      "# 标题",
      "```yigua",
      "111111",
      "```",
      "中间内容",
      "```yigua",
      "111111",
      "```",
      "结尾",
    ].join("\n");
    const result = replaceBlockSource(text, { lineStart: 5, lineEnd: 7 }, "111111", "111110");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const rows = result.text.split("\n");
    expect(rows[2]).toBe("111111");
    expect(rows[6]).toBe("111110");
    expect(rows[0]).toBe("# 标题");
    expect(rows[4]).toBe("中间内容");
    expect(rows[8]).toBe("结尾");
  });

  it("多行模式替换只改变目标代码块", () => {
    const text = "前文\r\n```yigua\r\n111111\r\n```\r\n后文";
    const next = "111110\nmode: liuyao\n上爻: 标注";
    const result = replaceBlockSource(text, { lineStart: 1, lineEnd: 3 }, "111111", next);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.text).toBe("前文\r\n```yigua\r\n111110\r\nmode: liuyao\r\n上爻: 标注\r\n```\r\n后文");
    expect(result.text.replace(/\r\n/g, "")).not.toContain("\n");
  });

  it("LF 文档保持 LF 与末尾换行", () => {
    const text = "```yigua\n111\n```\n";
    const result = replaceBlockSource(text, { lineStart: 0, lineEnd: 2 }, "111", "110");
    expect(result).toEqual({ ok: true, text: "```yigua\n110\n```\n" });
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
});
