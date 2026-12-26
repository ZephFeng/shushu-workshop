import { describe, expect, it } from "vitest";
import { planBlockInsertion } from "../src/core/insert";

const MD = '```yigua\n- lines: "111111"\n```';

describe("光标插入规划", () => {
  it("空文档光标原点无前缀", () => {
    expect(planBlockInsertion("", MD, { line: 0, ch: 0 })).toEqual({ ok: true, text: `${MD}\n` });
  });

  it("行中光标加换行前缀，行首不加", () => {
    expect(planBlockInsertion("hello", MD, { line: 0, ch: 3 })).toEqual({ ok: true, text: `\n${MD}\n` });
    expect(planBlockInsertion("hello", MD, { line: 0, ch: 0 })).toEqual({ ok: true, text: `${MD}\n` });
  });

  it("有选中文字时拒绝，避免替换并删除原文", () => {
    expect(planBlockInsertion("hello", MD, { line: 0, ch: 3 }, true)).toEqual({
      ok: false,
      error: "当前有选中文字，请先取消选择再插入排盘，避免替换原有内容。",
    });
  });

  it("光标在未闭合围栏内拒绝（```/~~~/带语言/缩进开栏）", () => {
    expect(planBlockInsertion("before\n```js\nconst a = 1;\n", MD, { line: 2, ch: 0 }).ok).toBe(false);
    expect(planBlockInsertion("before\n~~~\nx\n", MD, { line: 2, ch: 0 }).ok).toBe(false);
    expect(planBlockInsertion("before\n   ```\nx\n", MD, { line: 2, ch: 0 }).ok).toBe(false);
  });

  it("光标在已闭合围栏之后允许", () => {
    expect(planBlockInsertion("a\n```\nx\n```\nafter", MD, { line: 4, ch: 2 }).ok).toBe(true);
  });

  it("光标行本身是开栏或闭栏行拒绝", () => {
    expect(planBlockInsertion("a\n```js\n", MD, { line: 1, ch: 0 }).ok).toBe(false);
    expect(planBlockInsertion("a\n```\nx\n```\n", MD, { line: 3, ch: 0 }).ok).toBe(false);
  });

  it("CRLF 全文围栏检测正确", () => {
    expect(planBlockInsertion("a\r\n```\r\nx\r\n", MD, { line: 2, ch: 0 }).ok).toBe(false);
    expect(planBlockInsertion("a\r\n```\r\nx\r\n```\r\nb", MD, { line: 4, ch: 1 }).ok).toBe(true);
  });
});
