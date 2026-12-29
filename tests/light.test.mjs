import assert from 'node:assert/strict';
import test from 'node:test';
import { changeLight, FACTORY, lit, normalizeLight, STEPS } from '../src/light.ts';

const paper = { light: ['#e8e7e2', '#1a1a19'], dark: ['#1b1b1a', '#dddcd8'], whiteLight: ['#ffffff', '#000000'], whiteDark: ['#000000', '#ffffff'] };
const luminance = rgb => rgb.map(v => v / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);

test('bad saved values fall back to safe ones', () => {
  assert.deepEqual(normalizeLight(null), FACTORY);
  assert.deepEqual(normalizeLight({ on: true, brightness: 99, warmth: -3 }), { on: true, brightness: 10, warmth: 0 });
  assert.deepEqual(normalizeLight({ on: 'yes', brightness: NaN, warmth: '7' }), FACTORY);
});

test('moving a control turns the light on and zero turns it off', () => {
  assert.equal(changeLight(FACTORY, { warmth: 6 }).on, true);
  assert.deepEqual(changeLight({ on: true, brightness: 1, warmth: 4 }, { brightness: 0 }), { on: false, brightness: 0, warmth: 4 });
  assert.deepEqual(changeLight({ on: false, brightness: 0, warmth: 4 }, { on: true }), { on: true, brightness: 1, warmth: 4 });
  assert.deepEqual(changeLight({ on: true, brightness: 7, warmth: 2 }, { on: false }), { on: false, brightness: 7, warmth: 2 });
});

test('without light the paper does not change', () => {
  assert.deepEqual(lit('#e8e7e2', FACTORY), [232, 231, 226]);
});

test('every step is brighter or warmer than the one before', () => {
  for (let i = 1; i <= STEPS; i++) {
    const page = (brightness, warmth) => lit('#e8e7e2', { on: true, brightness, warmth });
    assert.ok(page(i, 0)[0] > (i > 1 ? page(i - 1, 0)[0] : 232));
    assert.ok(page(5, i)[2] < page(5, i - 1)[2]);
  }
});

test('ink stays readable at every step', () => {
  for (const [name, [page, ink]] of Object.entries(paper)) for (let b = 1; b <= STEPS; b++) for (let w = 0; w <= STEPS; w++) {
    const [x, y] = [page, ink].map(hex => luminance(lit(hex, { on: true, brightness: b, warmth: w }))).sort((p, q) => q - p);
    assert.ok((x + 0.05) / (y + 0.05) >= 10, `${name} ${b}/${w}`);
  }
});

test('white paper takes the tint and never goes past white', () => {
  assert.deepEqual(lit('#ffffff', { on: true, brightness: 10, warmth: 0 }), [255, 255, 255]);
  assert.deepEqual(lit('#ffffff', { on: true, brightness: 10, warmth: 10 }), [255, 230, 173]);
});
