import { PluginSettingTab, type App, type SettingDefinitionItem } from 'obsidian';
import type FrontlightPlugin from './main';
import { drawControls } from './panel';
import { text } from './text';

export class FrontlightSettings extends PluginSettingTab {
  constructor(app: App, private frontlight: FrontlightPlugin) { super(app, frontlight); }

  getSettingDefinitions(): SettingDefinitionItem[] {
    const t = text();
    return [
      {
        name: t.light, desc: t.lightDesc, aliases: [t.brightness, t.warmth],
        render: setting => {
          setting.settingEl.addClass('frontlight-setting');
          return drawControls(setting.controlEl, this.frontlight);
        },
      },
      { name: t.statusBar, desc: t.statusBarDesc, control: { type: 'toggle', key: 'statusBar' } },
    ];
  }

  getControlValue(key: string): unknown {
    return key === 'statusBar' ? this.frontlight.settings.statusBar : super.getControlValue(key);
  }

  async setControlValue(key: string, value: unknown): Promise<void> {
    if (key !== 'statusBar') return;
    this.frontlight.settings.statusBar = value === true;
    this.frontlight.drawStatus();
    await this.frontlight.saveData(this.frontlight.settings);
  }
}
