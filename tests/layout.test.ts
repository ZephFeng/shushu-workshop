import { describe, expect, it } from "vitest";
import {
  createGuaBlock,
  enableLiuyao,
  parseGroupSource,
  replaceBlockSource,
  serializeGroupSource,
  setBlockLineAttr,
  setBlockNote,
  setGuaMode,
  toggleBlockLine,
} from "../src/core/block";
import {
  insertGroupBlock,
  meihuaYongSide,
  promoteFirstDerivedBlock,
  removeGroupBlock,
  replaceGroupBlock,
} from "../src/core/layout";

describe("卦象组", () => {
  it("单卦源码为 YAML，不产生分隔符", () => {
    const source = serializeGroupSource([createGuaBlock("111101")]);
    expect(source).toBe('- lines: "111101"');
    expect(parseGroupSource(source)).toEqual({
      ok: true,
      blocks: [createGuaBlock("111101")],
    });
  });

  it("多个卦为 YAML 列表，并可带单行 label", () => {
    const blocks = [
      { ...createGuaBlock("111110"), label: "本卦" },
      { ...createGuaBlock("111101"), label: "变卦" },
    ];
    const source = '- lines: "111110"\n  label: "本卦"\n- lines: "111101"\n  label: "变卦"';
    expect(serializeGroupSource(blocks)).toBe(source);
    expect(parseGroupSource(source)).toEqual({ ok: true, blocks });
  });

  it("组内六爻标注只属于对应卦", () => {
    const first = setBlockNote(enableLiuyao(createGuaBlock("111110")), 0, "初爻文字");
    const second = createGuaBlock("111101");
    const source = serializeGroupSource([first, second]);
    expect(source).toContain("mode: liuyao");
    expect(source.indexOf("mode: liuyao")).toBeLessThan(source.indexOf("- lines: \"111101\""));
    const parsed = parseGroupSource(source);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.blocks[0]?.mode).toBe("liuyao");
      expect(parsed.blocks[1]?.mode).toBeUndefined();
      expect(parsed.blocks[0]?.notes[0]).toBe("初爻文字");
    }
  });

  it("replaceGroupBlock 只更新指定卦且不修改原数组", () => {
    const group = [createGuaBlock("111111"), createGuaBlock("000000")];
    const changed = toggleBlockLine(group[0]!, 5);
    const next = replaceGroupBlock(group, 0, changed);
    expect(next[0]?.lines).toBe("111110");
    expect(next[1]?.lines).toBe("000000");
    expect(group[0]?.lines).toBe("111111");
    expect(next).not.toBe(group);
  });

  it("insertGroupBlock 可尾部或指定位置插入", () => {
    const group = [createGuaBlock("111111")];
    const tail = insertGroupBlock(group, createGuaBlock("000000"));
    expect(tail.map((block) => block.lines)).toEqual(["111111", "000000"]);
    const head = insertGroupBlock(group, createGuaBlock("101010"), 0);
    expect(head.map((block) => block.lines)).toEqual(["101010", "111111"]);
  });

  it("removeGroupBlock 不允许删到空组", () => {
    const group = [createGuaBlock("111111"), createGuaBlock("000000")];
    expect(removeGroupBlock(group, 0).map((block) => block.lines)).toEqual(["000000"]);
    expect(() => removeGroupBlock([createGuaBlock("111111")], 0)).toThrow();
  });

  it("首位派生卡提升为本卦，其余标签与原数组保持不变", () => {
    const orphan = [
      { ...createGuaBlock("111111"), label: "互卦" },
      { ...createGuaBlock("000000"), label: "变卦" },
    ];
    const next = promoteFirstDerivedBlock(orphan);
    expect(next.map((block) => block.label)).toEqual(["本卦", "变卦"]);
    expect(next[1]).toBe(orphan[1]);
    expect(orphan.map((block) => block.label)).toEqual(["互卦", "变卦"]);

    const custom = [{ ...createGuaBlock("111111"), label: "问事" }];
    expect(promoteFirstDerivedBlock(custom)).toBe(custom);
  });

  it("meihuaYongSide 按动爻所在卦计算用卦", () => {
    let block = setGuaMode(createGuaBlock("111110"), "meihua");
    block = setBlockLineAttr(block, 5, { dong: true });
    expect(meihuaYongSide(block)).toBe("upper");
    let lower = setGuaMode(createGuaBlock("111110"), "meihua");
    lower = setBlockLineAttr(lower, 0, { dong: true });
    expect(meihuaYongSide(lower)).toBe("lower");
    expect(meihuaYongSide(createGuaBlock("111110"))).toBeNull();
  });

  it("拒绝空记录、连续分隔符和越界序号", () => {
    expect(parseGroupSource("- lines: \"111111\"\n- lines: \"\"\n").ok).toBe(false);
    expect(parseGroupSource("").ok).toBe(false);
    expect(() => replaceGroupBlock([createGuaBlock("111")], 2, createGuaBlock("110"))).toThrow();
  });

  it("拒绝无法识别的 YAML 内容", () => {
    expect(parseGroupSource("- lines: \"111111\"\n  乱写: 值").ok).toBe(false);
  });

  it("多卦组变爻只改目标卦且保持 YAML", () => {
    const source = '- lines: "111110"\n- lines: "001110"';
    const text = `\`\`\`yigua\n${source}\n\`\`\``;
    const next = '- lines: "111111"\n- lines: "001110"';
    const result = replaceBlockSource(text, { lineStart: 0, lineEnd: 3 }, source, next);
    expect(result).toEqual({ ok: true, text: `\`\`\`yigua\n${next}\n\`\`\`` });
  });
});
