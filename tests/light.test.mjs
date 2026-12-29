import assert from 'node:assert/strict';
import test from 'node:test';
import { changeLight, FACTORY, lightOfTheme, normalizeLight } from '../src/light.ts';

test('bad saved values fall back to safe ones', () => {
  assert.deepEqual(normalizeLight(null), FACTORY);
  assert.deepEqual(normalizeLight({ on: true, brightness: 99, warmth: -3 }), { on: true, brightness: 10, warmth: 0 });
  assert.deepEqual(normalizeLight({ on: 'yes', brightness: NaN, warmth: '7' }), FACTORY);
});

test('moving a control turns the light on', () => {
  assert.deepEqual(changeLight(FACTORY, { warmth: 6 }), { on: true, brightness: 4, warmth: 6 });
  assert.deepEqual(changeLight({ on: true, brightness: 1, warmth: 4 }, { brightness: 0 }), { on: true, brightness: 0, warmth: 4 });
});

test('the button keeps the values, and never turns on a light at zero', () => {
  assert.deepEqual(changeLight({ on: true, brightness: 7, warmth: 2 }, { on: false }), { on: false, brightness: 7, warmth: 2 });
  assert.deepEqual(changeLight({ on: false, brightness: 7, warmth: 2 }, { on: true }), { on: true, brightness: 7, warmth: 2 });
  assert.deepEqual(changeLight({ on: false, brightness: 0, warmth: 0 }, { on: true }), { ...FACTORY, on: true });
});

test('the panel shows the light of the theme, in whole steps', () => {
  assert.deepEqual(lightOfTheme({ brightness: 3, warmth: 0 }, FACTORY), { on: true, brightness: 3, warmth: 0 });
  assert.deepEqual(lightOfTheme({ brightness: 0, warmth: 5.6 }, FACTORY), { on: true, brightness: 0, warmth: 6 });
  assert.deepEqual(lightOfTheme({ brightness: 0, warmth: 0 }, { on: true, brightness: 8, warmth: 2 }), { on: false, brightness: 8, warmth: 2 });
});
