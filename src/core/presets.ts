import { createGuaBlock, setGuaMode, toYiguaMarkdown, type GuaBlock, type GuaMode } from "./block";

/** 默认卦：乾为天（六爻全阳），作为各卦预设的中性起点。 */
export const DEFAULT_GUA_LINES = "111111";

/**
 * 系统无关的预设描述符契约：右键菜单与插入逻辑只依赖 createDefaultMarkdown()。
 * 概念上对应 {type,time,data,annotations} 的初始化入口；各系统 data 形状差异极大，
 * 故通用接口不暴露 GuaBlock 等私有模型。未来奇门/大六壬/小六壬实现同一接口即可入菜单。
 */
export interface PresetDescriptor {
  /** 全局唯一 id，如 "gua-plain"。 */
  readonly id: string;
  /** 数据模型家族："gua"；未来 "qimen" | "daliuren" | "xiaoliuren"。 */
  readonly system: string;
  /** 菜单显示名。 */
  readonly title: string;
  /** 该预设产出的代码块语言，供 app 侧按语言分派渲染器。 */
  readonly codeBlockLang: string;
  /** 含围栏的完整代码块文本。 */
  createDefaultMarkdown(): string;
}

/** 卦系统预设：system 固定 "gua"，mode 为初始模式（普通 = undefined，序列化时省略）。 */
export interface GuaPresetDescriptor extends PresetDescriptor {
  readonly system: "gua";
  readonly mode?: GuaMode;
  /** 卦系统私有工厂，供测试与未来复用；不出现在通用接口上。 */
  createDefaultBlock(): GuaBlock;
}

/** 生成默认卦（乾为天）块；mode 省略时为普通模式。组内追加默认卦复用此工厂。 */
export function createDefaultGuaBlock(mode?: GuaMode): GuaBlock {
  const base = createGuaBlock(DEFAULT_GUA_LINES);
  return mode ? setGuaMode(base, mode) : base;
}

function guaPreset(id: string, title: string, mode?: GuaMode): GuaPresetDescriptor {
  const createDefaultBlock = (): GuaBlock => createDefaultGuaBlock(mode);
  return {
    id,
    system: "gua",
    title,
    codeBlockLang: "yigua",
    mode,
    createDefaultBlock,
    createDefaultMarkdown: () => toYiguaMarkdown(createDefaultBlock()),
  };
}

/** 卦系统预设注册表（本次「添加排盘」子菜单内容）。 */
export const GUA_PRESETS: readonly GuaPresetDescriptor[] = [
  guaPreset("gua-plain", "普通卦象"),
  guaPreset("gua-liuyao", "六爻", "liuyao"),
  guaPreset("gua-meihua", "梅花易数", "meihua"),
];

/** 菜单唯一数据源。未来新增独立系统时在此并入其预设，菜单构建代码零改动。 */
export const SYSTEM_PRESETS: readonly PresetDescriptor[] = [...GUA_PRESETS];
