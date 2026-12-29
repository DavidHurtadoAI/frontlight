export interface Light { on: boolean; brightness: number; warmth: number }

export const STEPS = 10;
export const FACTORY: Light = { on: false, brightness: 4, warmth: 4 };

/** The grays of the theme, from the page to the ink. */
export const GRAYS = ['page', 'page-2', 'page-3', 'rule-soft', 'rule', 'faint', 'muted', 'ink'];

// The theme's own amber at full warmth: how much red, green and blue is left.
const AMBER = [1, 0.9, 0.68];
// At full brightness the gray page of the theme reaches white.
const GAIN = 0.1;

const step = (value: unknown, fallback: number) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(STEPS, Math.round(value))) : fallback;

export function normalizeLight(value: unknown): Light {
  const saved = (typeof value === 'object' && value !== null ? value : {}) as Partial<Record<keyof Light, unknown>>;
  const brightness = step(saved.brightness, FACTORY.brightness);
  return { on: saved.on === true && brightness > 0, brightness, warmth: step(saved.warmth, FACTORY.warmth) };
}

/** Moving a control turns the light on. Brightness zero turns it off. */
export function changeLight(light: Light, change: Partial<Light>): Light {
  const next = normalizeLight({ ...light, ...change });
  if (change.on === undefined) return { ...next, on: next.brightness > 0 };
  return change.on && next.brightness === 0 ? { ...next, on: true, brightness: 1 } : next;
}

/** One gray of the theme under the light, as red, green and blue. */
export function lit(hex: string, light: Light): number[] {
  const gray = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  if (!light.on) return gray;
  const b = light.brightness / STEPS;
  // Nothing gets brighter than white, so a white paper only takes the tint.
  const gain = Math.min(1 + GAIN * b, 255 / Math.max(1, ...gray));
  // A dim light tints the page less than a bright one.
  const tint = (light.warmth / STEPS) * (0.4 + 0.6 * b);
  return gray.map((value, i) => Math.round(value * gain * (1 - (1 - AMBER[i]) * tint)));
}
