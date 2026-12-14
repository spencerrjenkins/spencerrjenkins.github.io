import { expect, it } from 'vitest';
import { phaseAt } from '../../src/game/sky.ts';

it.each([
  ['2026-12-13T20:00:00Z', 'day'],
  ['2026-12-14T02:00:00Z', 'dusk'],
  ['2026-12-13T15:00:00Z', 'dusk'],
  ['2026-12-14T08:00:00Z', 'night'],
])('at %s it is %s in San Francisco', (time, phase) => {
  expect(phaseAt(new Date(time))).toBe(phase);
});
