import { describe, expect, it } from "vitest";
import { parseGroupSource } from "../src/core/block";
import {
  createDefaultGuaBlock,
  DEFAULT_GUA_LINES,
  GUA_PRESETS,
  SYSTEM_PRESETS,
  type PresetDescriptor,
} from "../src/core/presets";

describe("预设注册表", () => {
  it("本次包含三个卦预设且顺序固定", () => {
    expect(SYSTEM_PRESETS).toHaveLength(3);
    expect(SYSTEM_PRESETS.map((preset) => preset.title)).toEqual(["普通卦象", "六爻", "梅花易数"]);
    expect(GUA_PRESETS.map((preset) => preset.id)).toEqual(["gua-plain", "gua-liuyao", "gua-meihua"]);
  });

  it("id 唯一、代码块语言与系统正确", () => {
    const ids = SYSTEM_PRESETS.map((preset) => preset.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const preset of SYSTEM_PRESETS) {
      expect(preset.codeBlockLang).toBe("yigua");
      expect(preset.system).toBe("gua");
    }
  });

  it("默认块为乾为天、六空标注，模式分别省略/六爻/梅花", () => {
    for (const preset of GUA_PRESETS) {
      const block = preset.createDefaultBlock();
      expect(block.lines).toBe(DEFAULT_GUA_LINES);
      expect(block.notes).toEqual(["", "", "", "", "", ""]);
    }
    expect(GUA_PRESETS[0]?.createDefaultBlock().mode).toBeUndefined();
    expect(GUA_PRESETS[1]?.createDefaultBlock().mode).toBe("liuyao");
    expect(GUA_PRESETS[2]?.createDefaultBlock().mode).toBe("meihua");
  });

  it("默认 markdown 精确匹配序列化格式", () => {
    expect(GUA_PRESETS[0]?.createDefaultMarkdown()).toBe('```yigua\n- lines: "111111"\n```');
    expect(GUA_PRESETS[1]?.createDefaultMarkdown()).toBe('```yigua\n- lines: "111111"\n  mode: liuyao\n```');
    expect(GUA_PRESETS[2]?.createDefaultMarkdown()).toBe('```yigua\n- lines: "111111"\n  mode: meihua\n```');
  });

  it("默认 markdown 剥围栏后可解析往返", () => {
    for (const preset of GUA_PRESETS) {
      const markdown = preset.createDefaultMarkdown();
      const body = markdown.replace(/^```yigua\n/, "").replace(/\n```$/, "");
      const parsed = parseGroupSource(body);
      expect(parsed.ok).toBe(true);
      if (parsed.ok) expect(parsed.blocks).toEqual([preset.createDefaultBlock()]);
    }
  });

  it("通用接口不依赖卦私有模型，未来独立系统可实现", () => {
    const future: PresetDescriptor = {
      id: "qimen-default",
      system: "qimen",
      title: "奇门遁甲",
      codeBlockLang: "qimen",
      createDefaultMarkdown: () => "```qimen\n{}\n```",
    };
    expect(future.createDefaultMarkdown()).toContain("```qimen");
  });
});

describe("组内追加默认卦工厂", () => {
  it("省略模式为普通、跟随六爻/梅花", () => {
    expect(createDefaultGuaBlock().mode).toBeUndefined();
    expect(createDefaultGuaBlock("liuyao").mode).toBe("liuyao");
    expect(createDefaultGuaBlock("meihua").mode).toBe("meihua");
  });

  it("恒为乾为天六爻位、六空标注", () => {
    for (const mode of [undefined, "liuyao", "meihua"] as const) {
      const block = createDefaultGuaBlock(mode);
      expect(block.lines).toBe(DEFAULT_GUA_LINES);
      expect(block.notes).toEqual(["", "", "", "", "", ""]);
    }
  });
});
