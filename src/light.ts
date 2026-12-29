export interface Light { on: boolean; brightness: number; warmth: number }

export const STEPS = 10;
export const FACTORY: Light = { on: false, brightness: 4, warmth: 4 };

const step = (value: unknown, fallback: number) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(STEPS, Math.round(value))) : fallback;

export function normalizeLight(value: unknown): Light {
  const saved = (typeof value === 'object' && value !== null ? value : {}) as Partial<Record<keyof Light, unknown>>;
  return { on: saved.on === true, brightness: step(saved.brightness, FACTORY.brightness), warmth: step(saved.warmth, FACTORY.warmth) };
}

/** Moving a control turns the light on. There is nothing to turn on at zero, so then it starts again. */
export function changeLight(light: Light, change: Partial<Light>): Light {
  const next = normalizeLight({ ...light, on: true, ...change });
  return change.on && next.brightness + next.warmth === 0 ? { ...FACTORY, on: true } : next;
}

/** The light as the theme has it. With both sliders at zero, it is off and the panel keeps its last values. */
export function lightOfTheme(theme: ThemeLight, last: Light): Light {
  return theme.brightness + theme.warmth === 0 ? { ...last, on: false } : normalizeLight({ on: true, ...theme });
}

export interface ThemeLight { brightness: number; warmth: number }

export const sameLight = (a: ThemeLight, b: ThemeLight): boolean => a.brightness === b.brightness && a.warmth === b.warmth;
