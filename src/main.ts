import { debounce, Plugin, setIcon, setTooltip } from 'obsidian';
import { changeLight, GRAYS, lit, normalizeLight, type Light } from './light';
import { LightPanel } from './panel';
import { FrontlightSettings } from './settings';
import { text } from './text';

const STORE = 'frontlight-light';

export default class FrontlightPlugin extends Plugin {
  settings = { statusBar: true };
  light: Light = normalizeLight(null);
  themeActive = false;
  /** Until the light is used for the first time, the theme keeps its own look. */
  private used = false;
  private listeners = new Map<() => void, Document>();
  private status!: HTMLElement;

  async onload(): Promise<void> {
    const t = text();
    const data = (await this.loadData()) as Partial<typeof this.settings> | null;
    this.settings.statusBar = data?.statusBar !== false;
    const saved: unknown = this.app.loadLocalStorage(STORE);
    this.used = Boolean(saved);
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

    // Light and dark mode, another theme or another paper: the grays change.
    this.registerEvent(this.app.workspace.on('css-change', () => this.apply()));
    this.registerEvent(this.app.workspace.on('window-open', () => this.apply()));
    this.app.workspace.onLayoutReady(() => this.apply());
    this.apply();
  }

  onunload(): void {
    for (const doc of this.documents()) paint(doc.body, null, this.light);
    this.tellOthers();
  }

  change(change: Partial<Light>): void {
    this.light = changeLight(this.light, change);
    this.used = true;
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
    if (on) this.status.createSpan({ cls: 'status-bar-item-segment', text: `${brightness * 10}%` });
    setTooltip(this.status, `${t.light}: ${on ? `${brightness * 10}%, ${t.warmth.toLowerCase()} ${warmth}` : t.off.toLowerCase()}`, { placement: 'top' });
  }

  private apply(): void {
    for (const doc of this.documents()) {
      const grays = themeGrays(doc.body);
      if (doc === document) this.themeActive = grays !== null;
      paint(doc.body, this.used ? grays : null, this.light);
    }
    this.drawStatus();
    for (const listener of this.listeners.keys()) listener();
  }

  /** The graph and other canvases read the colors again when they hear this. */
  private tellOthers = debounce(() => this.app.workspace.trigger('css-change'), 300, true);

  /** The settings may open in a window of their own, which is not a leaf. */
  private documents(): Set<Document> {
    const all = new Set([document, activeDocument, ...this.listeners.values()]);
    this.app.workspace.iterateAllLeaves(leaf => { all.add(leaf.view.containerEl.ownerDocument); });
    return all;
  }
}

/** The grays of the paper without any light, or null when another theme is active. */
function themeGrays(body: HTMLElement): string[] | null {
  const probe = body.createDiv({ cls: body.hasClass('theme-dark') ? 'theme-dark' : 'theme-light' });
  probe.toggleClass('fl-light-white', body.hasClass('fl-light-white'));
  const style = getComputedStyle(probe);
  const grays = GRAYS.map(name => style.getPropertyValue(`--fl-${name}`).trim());
  probe.remove();
  return grays.every(gray => /^#[0-9a-f]{6}$/i.test(gray)) ? grays : null;
}

function paint(body: HTMLElement, grays: string[] | null, light: Light): void {
  const props: Record<string, string> = {};
  GRAYS.forEach((name, i) => { props[`--fl-${name}`] = grays ? `rgb(${lit(grays[i], light).join(', ')})` : ''; });
  props['--fl-ink-rgb'] = grays ? lit(grays[GRAYS.length - 1], light).join(', ') : '';
  body.setCssProps(props);
}
