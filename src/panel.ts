import { Platform, Scope, setIcon } from 'obsidian';
import type FrontlightPlugin from './main';
import { STEPS, type Light } from './light';
import { text } from './text';

// Obsidian shows a tooltip for every aria-label, and here it would cover the
// controls. So the names for screen readers are hidden text instead.
let ids = 0;
function nameFor(el: HTMLElement, name: string): void {
  const id = `frontlight-name-${++ids}`;
  el.createSpan({ cls: 'frontlight-name', text: name, attr: { id } });
  el.setAttr('aria-labelledby', id);
}

type Control = 'brightness' | 'warmth';

/** Draws the light controls and keeps them up to date. Returns how to stop. */
export function drawControls(parent: HTMLElement, plugin: FrontlightPlugin): () => void {
  const t = text();
  const root = parent.createDiv({ cls: 'frontlight-controls' });
  const warning = root.createDiv({ cls: 'frontlight-warning', text: t.noTheme });
  const redraws = (['brightness', 'warmth'] as Control[]).map(key => drawBar(root, plugin, key));
  const power = root.createEl('button', { cls: 'frontlight-power' });
  power.addEventListener('click', () => plugin.change({ on: !plugin.light.on }));
  const redraw = () => {
    warning.toggle(!plugin.themeActive);
    root.toggleClass('is-off', !plugin.light.on);
    power.setText(plugin.light.on ? t.turnOff : t.turnOn);
    for (const draw of redraws) draw(plugin.light);
  };
  redraw();
  return plugin.onLight(redraw, root.ownerDocument);
}

function drawBar(root: HTMLElement, plugin: FrontlightPlugin, key: Control): (light: Light) => void {
  const t = text(), name = t[key];
  const set = (value: number) => plugin.change({ [key]: Math.max(0, Math.min(STEPS, value)) });
  const head = root.createDiv({ cls: 'frontlight-head' });
  head.createSpan({ text: name });
  const label = head.createSpan();
  const row = root.createDiv({ cls: 'frontlight-row' });
  const button = (icon: string, word: string, by: number) => {
    const el = row.createEl('button', { cls: 'frontlight-step' });
    setIcon(el, icon);
    nameFor(el, `${name}: ${word}`);
    el.addEventListener('click', () => set(plugin.light[key] + by));
    return el;
  };
  const less = button('minus', t.less, -1);
  const bar = row.createDiv({
    cls: 'frontlight-bar',
    attr: { role: 'slider', tabindex: '0', 'aria-valuemin': '0', 'aria-valuemax': String(STEPS) },
  });
  const cells = Array.from({ length: STEPS }, () => bar.createDiv({ cls: 'frontlight-cell' }));
  nameFor(bar, name);
  const more = button('plus', t.more, 1);

  const point = (event: PointerEvent) => {
    const box = bar.getBoundingClientRect();
    set(Math.ceil(((event.clientX - box.left) / box.width) * STEPS));
  };
  bar.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    bar.setPointerCapture(event.pointerId);
    point(event);
  });
  bar.addEventListener('pointermove', event => { if (bar.hasPointerCapture(event.pointerId)) point(event); });
  bar.addEventListener('keydown', event => {
    const now = plugin.light[key];
    const next = { ArrowLeft: now - 1, ArrowDown: now - 1, ArrowRight: now + 1, ArrowUp: now + 1, Home: 0, End: STEPS }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    set(next);
  });

  return light => {
    const value = light[key], shown = key === 'brightness' ? `${value * STEPS}%` : String(value);
    label.setText(shown);
    bar.setAttrs({ 'aria-valuenow': value, 'aria-valuetext': shown });
    cells.forEach((cell, i) => cell.toggleClass('is-on', i < value));
    less.disabled = value === 0;
    more.disabled = value === STEPS;
  };
}

/** The panel that drops over the page, next to the button that opened it. */
export class LightPanel {
  private close: (() => void) | null = null;

  constructor(private plugin: FrontlightPlugin) { plugin.register(() => this.hide()); }

  hide(): void { this.close?.(); }

  toggle(anchor?: HTMLElement): void {
    if (this.close) { this.hide(); return; }
    this.show(anchor?.isShown() ? anchor : undefined);
  }

  private show(anchor?: HTMLElement): void {
    const doc = anchor?.ownerDocument ?? activeDocument, win = doc.defaultView ?? activeWindow;
    const keymap = this.plugin.app.keymap, before = doc.activeElement;
    const el = doc.body.createDiv({ cls: 'frontlight-panel', attr: { role: 'dialog', tabindex: '-1' } });
    nameFor(el, text().light);
    el.toggleClass('is-sheet', Platform.isPhone);
    const stop = drawControls(el, this.plugin);
    if (!Platform.isPhone) place(el, win, anchor);

    const scope = new Scope(this.plugin.app.scope);
    scope.register([], 'Escape', () => { this.hide(); return false; });
    keymap.pushScope(scope);
    const outside = (event: Event) => {
      const target = event.target as Node;
      if (!el.contains(target) && !anchor?.contains(target)) this.hide();
    };
    const resize = () => this.hide();
    doc.addEventListener('pointerdown', outside, true);
    win.addEventListener('resize', resize);
    this.close = () => {
      this.close = null;
      const inside = el.contains(doc.activeElement);
      stop();
      keymap.popScope(scope);
      doc.removeEventListener('pointerdown', outside, true);
      win.removeEventListener('resize', resize);
      el.remove();
      if (inside && before?.instanceOf(HTMLElement)) before.focus({ preventScroll: true });
    };
    el.focus({ preventScroll: true });
  }
}

function place(el: HTMLElement, win: Window, anchor?: HTMLElement): void {
  const gap = 8, w = el.offsetWidth, h = el.offsetHeight, box = anchor?.getBoundingClientRect();
  const fit = (value: number, max: number) => Math.max(gap, Math.min(value, max - gap));
  let x = (win.innerWidth - w) / 2, y = 64;
  if (box && box.top > win.innerHeight - 60) { x = box.right - w; y = box.top - h - gap; } // status bar
  else if (box) { x = box.right + gap; y = box.top; } // ribbon
  el.setCssStyles({ left: `${fit(x, win.innerWidth - w)}px`, top: `${fit(y, win.innerHeight - h)}px` });
}
