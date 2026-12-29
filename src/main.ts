import { debounce, Plugin, setIcon, setTooltip } from 'obsidian';
import { changeLight, lightOfTheme, normalizeLight, sameLight, STEPS, type Light, type ThemeLight } from './light';
import { LightPanel } from './panel';
import { FrontlightSettings } from './settings';
import { text } from './text';

const STORE = 'frontlight-light';
// The theme goes from 0 to 100 in brightness and from 0 to 10 in warmth.
const BRIGHTNESS = '--fl-brightness';
const WARMTH = '--fl-warmth';
// The warmth of the light chosen in the theme: Soft, Warm or Amber. The slider adds to it.
const START = '--fl-start';
const NAMES = [BRIGHTNESS, WARMTH, START];

export default class FrontlightPlugin extends Plugin {
  settings = { statusBar: true };
  light: Light = normalizeLight(null);
  themeActive = false;
  /** False while the theme is in charge and the panel only shows them. */
  private inCharge = false;
  private theme: ThemeLight | null = null;
  /** The light of the theme the last time that everything was loaded. */
  private settled: ThemeLight | null = null;
  private listeners = new Map<() => void, Document>();
  private status!: HTMLElement;

  async onload(): Promise<void> {
    const t = text();
    const data = (await this.loadData()) as Partial<typeof this.settings> | null;
    this.settings.statusBar = data?.statusBar !== false;
    const saved: unknown = this.app.loadLocalStorage(STORE);
    this.inCharge = Boolean(saved);
    this.light = normalizeLight(saved);

    const panel = new LightPanel(this);
    const ribbon = this.addRibbonIcon('sun-medium', t.light, () => panel.toggle(ribbon));
    this.status = this.addStatusBarItem();
    this.status.addClass('mod-clickable', 'frontlight-status');
    this.status.setAttrs({ role: 'button', tabindex: '0' });
    this.registerDomEvent(this.status, 'click', () => panel.toggle(this.status));
    this.registerDomEvent(this.status, 'keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      panel.toggle(this.status);
    });

    this.addSettingTab(new FrontlightSettings(this.app, this));
    const command = (id: string, name: string, callback: () => void) => this.addCommand({ id, name, callback });
    command('open', t.open, () => panel.toggle());
    command('toggle', t.toggle, () => this.change({ on: !this.light.on }));
    command('brighter', t.brighter, () => this.change({ brightness: this.light.brightness + 1 }));
    command('dimmer', t.dimmer, () => this.change({ brightness: this.light.brightness - 1 }));
    command('warmer', t.warmer, () => this.change({ warmth: this.light.warmth + 1 }));
    command('cooler', t.cooler, () => this.change({ warmth: this.light.warmth - 1 }));

    this.registerEvent(this.app.workspace.on('css-change', () => this.readSoon()));
    this.registerEvent(this.app.workspace.on('window-open', () => this.apply()));
    this.app.workspace.onLayoutReady(() => this.readSoon());
    this.readTheme();
  }

  onunload(): void {
    this.readSoon.cancel();
    this.settle.cancel();
    for (const doc of this.documents()) paint(doc.body, null);
    this.tellOthers();
  }

  change(change: Partial<Light>): void {
    this.light = changeLight(this.light, change);
    this.inCharge = true;
    this.app.saveLocalStorage(STORE, this.light);
    this.apply();
    this.tellOthers();
  }

  onLight(listener: () => void, doc: Document): () => void {
    this.listeners.set(listener, doc);
    return () => { this.listeners.delete(listener); };
  }

  drawStatus(): void {
    const t = text(), { on, brightness, warmth } = this.light;
    this.status.toggle(this.settings.statusBar);
    this.status.empty();
    setIcon(this.status.createSpan({ cls: 'status-bar-item-icon' }), 'sun-medium');
    if (on && this.themeActive) this.status.createSpan({ cls: 'status-bar-item-segment', text: `${brightness * STEPS}%` });
    setTooltip(this.status, `${t.light}: ${on ? `${brightness * STEPS}%, ${t.warmth.toLowerCase()} ${warmth}` : t.off.toLowerCase()}`, { placement: 'top' });
  }

  private apply(): void {
    const { on, brightness, warmth } = this.light;
    const light = on ? { brightness, warmth } : { brightness: 0, warmth: 0 };
    for (const doc of this.documents()) paint(doc.body, this.theme && this.inCharge ? light : null);
    this.drawStatus();
    for (const listener of this.listeners.keys()) listener();
  }

  /** Style Settings takes the classes of the theme off and on again around this event, so this lets it finish. */
  private readSoon = debounce(() => { this.readTheme(); this.settle(); }, 50, true);

  private readTheme(): void {
    this.theme = themeLight(document.body);
    this.themeActive = this.theme !== null;
    if (this.theme && !this.inCharge) this.light = lightOfTheme(this.theme, this.light);
    this.apply();
  }

  /**
   * Whoever moved last wins: when the light of the theme changes, the panel lets go.
   * Style Settings writes its values a moment after a theme loads, so this waits.
   */
  private settle = debounce(() => {
    if (!this.theme) return;
    const moved = this.settled !== null && !sameLight(this.settled, this.theme);
    this.settled = this.theme;
    if (!moved || !this.inCharge) return;
    this.inCharge = false;
    this.app.saveLocalStorage(STORE, null);
    this.readTheme();
  }, 500, true);

  /** The graph and other canvases read the colors again when they hear this. */
  private tellOthers = debounce(() => this.app.workspace.trigger('css-change'), 300, true);

  /** The settings may open in a window of their own, which is not a leaf. */
  private documents(): Set<Document> {
    const all = new Set([document, activeDocument, ...this.listeners.values()]);
    this.app.workspace.iterateAllLeaves(leaf => { all.add(leaf.view.containerEl.ownerDocument); });
    return all;
  }
}

/** The light of the theme, without what this plugin wrote over it. Null with any other theme. */
function themeLight(body: HTMLElement): ThemeLight | null {
  const before = NAMES.map(name => [name, body.style.getPropertyValue(name)] as const);
  paint(body, null);
  const style = getComputedStyle(body);
  const [brightness, warmth, start] = NAMES.map(name => parseFloat(style.getPropertyValue(name)));
  body.setCssProps(Object.fromEntries(before));
  return Number.isNaN(brightness + warmth + start) ? null : { brightness: brightness / STEPS, warmth: Math.min(STEPS, start + warmth) };
}

/** The panel sets the whole light, so nothing is added to its warmth. */
function paint(body: HTMLElement, light: ThemeLight | null): void {
  body.setCssProps({
    [BRIGHTNESS]: light ? String(light.brightness * STEPS) : '',
    [WARMTH]: light ? String(light.warmth) : '',
    [START]: light ? '0' : '',
  });
}
