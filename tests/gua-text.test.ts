import { describe, expect, it } from "vitest";
import { createGuaBlock, serializeGroupSource, type GuaBlock } from "../src/core/block";
import { HEXAGRAMS } from "../src/core/gua";
import { getGuaTextModel, GUA_TEXT_ENTRIES, resolveGuaTextIndex } from "../src/core/gua-text";

function withDong(lines: string, moving: readonly number[]): GuaBlock {
  return {
    ...createGuaBlock(lines),
    lineAttrs: Array.from({ length: 6 }, (_, index) => moving.includes(index) ? { dong: true } : {}),
  };
}

describe("卦辞 / 爻辞数据", () => {
  it("恰好覆盖六十四卦，卦名、六位爻型与现有卦表一致", () => {
    expect(GUA_TEXT_ENTRIES).toHaveLength(64);
    expect(new Set(GUA_TEXT_ENTRIES.map((entry) => entry.lines)).size).toBe(64);
    for (const gua of HEXAGRAMS) {
      const entry = GUA_TEXT_ENTRIES.find((item) => item.lines === gua.lines);
      expect(entry, gua.name).toBeDefined();
      expect(entry?.name, gua.lines).toBe(gua.name);
      expect(entry?.guaci.trim().length, gua.name).toBeGreaterThan(0);
      expect(entry?.yaoci, gua.name).toHaveLength(6);
      expect(entry?.yaoci.every((text) => text.trim().length > 0), gua.name).toBe(true);
    }
  });

  it("仅乾坤有用九、用六", () => {
    const extras = GUA_TEXT_ENTRIES.filter((entry) => entry.extra !== undefined);
    expect(extras.map((entry) => [entry.lines, entry.extra])).toEqual([
      ["111111", "见群龙无首，吉。"],
      ["000000", "利永贞。"],
    ]);
  });

  it("代表卦原文锚点正确，爻辞按初到上存储", () => {
    const qian = getGuaTextModel(createGuaBlock("111111"));
    expect(qian).toMatchObject({
      name: "乾为天",
      guaci: "元亨，利贞。",
      yaoci: [
        { label: "初九", text: "潜龙勿用。" },
        { label: "九二", text: "见龙在田，利见大人。" },
        { label: "九三", text: "君子终日乾乾，夕惕若；厉，无咎。" },
        { label: "九四", text: "或跃在渊，无咎。" },
        { label: "九五", text: "飞龙在天，利见大人。" },
        { label: "上九", text: "亢龙，有悔。" },
      ],
      extra: { label: "用九", text: "见群龙无首，吉。" },
    });

    const anchors = [
      ["000000", "元亨，利牝马之贞。君子有攸往，先迷后得主，利。西南得朋，东北丧朋。安贞，吉。", "履霜，坚冰至。", "龙战于野，其血玄黄。"],
      ["100010", "元亨，利贞。勿用有攸往，利建侯。", "磐桓，利居贞，利建侯。", "乘马班如，泣血涟如。"],
      ["111101", "元亨。", "无交害，匪咎，艰则无咎。", "自天佑之，吉无不利。"],
      ["001000", "亨，君子有终。", "谦谦君子，用涉大川，吉。", "鸣谦，利用行师，征邑国。"],
      ["101010", "亨小，利贞，初吉终乱。", "曳其轮，濡其尾，无咎。", "濡其首，厉。"],
      ["010101", "亨。小狐汔济，濡其尾，无攸利。", "濡其尾，吝。", "有孚于饮酒，无咎，濡其首，有孚失是。"],
    ] as const;
    for (const [lines, guaci, first, last] of anchors) {
      const model = getGuaTextModel(createGuaBlock(lines));
      expect(model?.guaci, lines).toBe(guaci);
      expect(model?.yaoci[0]?.text, lines).toBe(first);
      expect(model?.yaoci[5]?.text, lines).toBe(last);
    }
  });

  it("通行写法与网页明显脱误的修正保持准确", () => {
    expect(getGuaTextModel(createGuaBlock("000001"))?.guaci).toBe("不利有攸往。");
    expect(getGuaTextModel(createGuaBlock("000110"))?.guaci).toBe("亨。王假有庙，利见大人，亨，利贞。用大牲吉，利有攸往。");
    expect(getGuaTextModel(createGuaBlock("010011"))?.yaoci[0]?.text).toBe("用拯马壮，吉。");
    expect(getGuaTextModel(createGuaBlock("011101"))?.yaoci[3]?.text).toBe("鼎折足，覆公餗，其形渥，凶。");
    expect(getGuaTextModel(createGuaBlock("010010"))?.yaoci[3]?.text).toBe("樽酒簋贰，用缶，纳约自牖，终无咎。");
  });

  it("三爻卦和无效六位数据不返回经文", () => {
    expect(getGuaTextModel(createGuaBlock("111"))).toBeNull();
    expect(getGuaTextModel({ lines: "111112", notes: [] })).toBeNull();
  });
});

describe("经文爻名与动爻展示模型", () => {
  it("乾坤及混合阴阳卦的爻名正确", () => {
    expect(getGuaTextModel(createGuaBlock("111111"))?.yaoci.map((line) => line.label)).toEqual([
      "初九", "九二", "九三", "九四", "九五", "上九",
    ]);
    expect(getGuaTextModel(createGuaBlock("000000"))?.yaoci.map((line) => line.label)).toEqual([
      "初六", "六二", "六三", "六四", "六五", "上六",
    ]);
    expect(getGuaTextModel(createGuaBlock("101010"))?.yaoci.map((line) => line.label)).toEqual([
      "初九", "六二", "九三", "六四", "九五", "上六",
    ]);
    expect(getGuaTextModel(createGuaBlock("010101"))?.yaoci.map((line) => line.label)).toEqual([
      "初六", "九二", "六三", "九四", "六五", "上九",
    ]);
  });

  it("无动、单动和多动逐爻投影，不改动其他爻", () => {
    expect(getGuaTextModel(createGuaBlock("111101"))?.yaoci.every((line) => !line.dong)).toBe(true);
    expect(getGuaTextModel(withDong("111101", [2]))?.yaoci.map((line) => line.dong)).toEqual([
      false, false, true, false, false, false,
    ]);
    expect(getGuaTextModel(withDong("111101", [0, 2, 5]))?.yaoci.map((line) => line.dong)).toEqual([
      true, false, true, false, false, true,
    ]);
  });

  it("用九、用六仅六爻全动时高亮", () => {
    for (const [lines, label] of [["111111", "用九"], ["000000", "用六"]] as const) {
      expect(getGuaTextModel(createGuaBlock(lines))?.extra).toMatchObject({ label, dong: false });
      expect(getGuaTextModel(withDong(lines, [0, 1, 2, 3, 4]))?.extra?.dong).toBe(false);
      expect(getGuaTextModel(withDong(lines, [0, 1, 2, 3, 4, 5]))?.extra?.dong).toBe(true);
    }
  });

  it("没有 lineAttrs 的派生卡不会继承或虚构动爻", () => {
    const derived = createGuaBlock("111110");
    const model = getGuaTextModel(derived);
    expect(model?.name).toBe("泽天夬");
    expect(model?.yaoci.every((line) => !line.dong)).toBe(true);
  });

  it("查询不修改 block 或 Markdown 序列化结果", () => {
    const block = withDong("111101", [0, 2, 5]);
    const snapshot = JSON.stringify(block);
    const source = serializeGroupSource([block]);
    const first = getGuaTextModel(block);
    const second = getGuaTextModel(block);
    expect(first).toEqual(second);
    expect(first?.yaoci).not.toBe(second?.yaoci);
    expect(JSON.stringify(block)).toBe(snapshot);
    expect(serializeGroupSource([block])).toBe(source);
  });
});

describe("经文侧栏阅读位置", () => {
  const first = createGuaBlock("111111");
  const middle = createGuaBlock("111101");
  const last = createGuaBlock("000000");

  it("前面的卡被删除时跟随同一张未编辑卡", () => {
    expect(resolveGuaTextIndex([first, middle, last], [middle, last], 2)).toBe(1);
  });

  it("当前卡被编辑时留在原位置", () => {
    const edited = { ...middle, label: "已编辑" };
    expect(resolveGuaTextIndex([first, middle, last], [first, edited, last], 1)).toBe(1);
  });

  it("当前卡被删除时显示同位置的后一卡", () => {
    expect(resolveGuaTextIndex([first, middle, last], [first, last], 1)).toBe(1);
  });

  it("末卡被删除时退到新的末卡，空组清空", () => {
    expect(resolveGuaTextIndex([first, middle, last], [first, middle], 2)).toBe(1);
    expect(resolveGuaTextIndex([first], [], 0)).toBeNull();
  });
});
