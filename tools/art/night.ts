import { LIGHTS } from '../../src/world/furniture.ts';
import { MARGIN, TILE, WORLD } from '../../src/world/plan.ts';
import { Canvas } from './canvas.ts';

const STEPS = 5;
const hex = (value: number) => Math.round(value).toString(16).padStart(2, '0');

/**
 * The after-dark overlay: deep blue everywhere, easing to a warm glow around each
 * lamp in a few dithered steps, the way a 16-bit console would have faked it.
 */
export function drawNight(): Canvas {
  const c = new Canvas(WORLD.width, WORLD.height);
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      let light = 0;
      for (const { at, radius } of LIGHTS) {
        const dx = x - (at[0] + MARGIN.left) * TILE;
        const dy = (y - (at[1] + MARGIN.top) * TILE) * 1.2;
        light = Math.max(light, 1 - Math.hypot(dx, dy) / radius);
      }
      const offset = ((x + y) % 2) * 0.5;
      const level =
        light > 0 ? Math.min(STEPS, Math.floor(light * STEPS * 1.5 + offset)) / STEPS : 0;
      const mix = (cold: number, warm: number) => hex(cold + (warm - cold) * level);
      c.px(x, y, `#${mix(18, 255)}${mix(20, 170)}${mix(66, 70)}${hex(150 - 122 * level)}`);
    }
  }
  return c;
}
