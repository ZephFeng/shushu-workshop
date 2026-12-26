import { Notice, type Editor, type Menu, type MenuItem, type Plugin } from "obsidian";
import { planBlockInsertion } from "../core/insert";
import { SYSTEM_PRESETS, type PresetDescriptor } from "../core/presets";

/**
 * setSubmenu 为运行时 API（约 1.4.10 起），官方 d.ts（含 1.16.0）未声明。
 * 用可选交叉类型 + 运行时守卫；缺失时降级为分组标题 + 平铺项，功能不丢失。
 */
type SubmenuCapableItem = MenuItem & { setSubmenu?: () => Menu };

/** 在编辑器原生右键菜单挂「添加排盘」子菜单；清理由 registerEvent 自动 off。 */
export function registerEditorMenu(plugin: Plugin): void {
  plugin.registerEvent(
    plugin.app.workspace.on("editor-menu", (menu: Menu, editor: Editor) => {
      menu.addItem((item) => {
        const submenu = (item as SubmenuCapableItem).setSubmenu?.();
        if (submenu) {
          item.setTitle("添加排盘").setIcon("hexagon");
          for (const preset of SYSTEM_PRESETS) {
            submenu.addItem((sub) =>
              sub.setTitle(preset.title).onClick(() => insertPreset(editor, preset)),
            );
          }
        } else {
          item.setTitle("添加排盘").setIsLabel(true);
          for (const preset of SYSTEM_PRESETS) {
            menu.addItem((flat) =>
              flat.setTitle(`添加排盘：${preset.title}`).onClick(() => insertPreset(editor, preset)),
            );
          }
        }
      });
    }),
  );
}

function insertPreset(editor: Editor, preset: PresetDescriptor): void {
  const cursor = editor.getCursor("from");
  const plan = planBlockInsertion(
    editor.getValue(),
    preset.createDefaultMarkdown(),
    cursor,
    editor.somethingSelected(),
  );
  if (!plan.ok) {
    new Notice(plan.error);
    return;
  }
  editor.replaceSelection(plan.text);
  editor.focus();
  new Notice(`已插入：${preset.title}（乾为天）`);
}
