import type { GameObj, KAPLAYCtx } from 'kaplay';
import { FURNITURE, footprint, type Placement } from '../world/furniture.ts';
import { SIDEWALK_ROW, TILE, WORLD } from '../world/plan.ts';
import type { Phase } from './sky.ts';

/** Draw order: floor, then flat things, then everything standing sorted by its feet. */
export const LAYER = { house: -3000, flat: -2000, standing: 0, light: 5000, icons: 6000 } as const;

export interface Placed {
  readonly item: Placement;
  readonly bounds: { x: number; y: number; width: number; height: number };
}

const STREETCAR = { every: 26, speed: 62, width: 112 } as const;
const DUSK = { color: [255, 128, 72], opacity: 0.16 } as const;

/** Adds the house and its furniture. Returns where each piece ended up on screen. */
export function addFurniture(k: KAPLAYCtx): readonly Placed[] {
  k.add([k.sprite('house'), k.pos(0, 0), k.z(LAYER.house)]);
  return FURNITURE.map((item) => {
    const foot = footprint(item);
    const [nudgeX, nudgeY] = item.nudge ?? [0, 0];
    const bottom = foot.y + foot.height;
    const object = k.add([
      k.sprite(item.sprite, item.anim ? { anim: item.anim } : {}),
      k.pos(0, 0),
      k.z(item.flat ? LAYER.flat : LAYER.standing + bottom + (item.sortBias ?? 0)),
      item.sprite,
    ]);
    const x = Math.round(foot.x + foot.width / 2 - object.width / 2) + nudgeX;
    const y = bottom - object.height + nudgeY;
    object.pos = k.vec2(x, y);
    return { item, bounds: { x, y, width: object.width, height: object.height } };
  });
}

/** The toy train circling its table, and the streetcar that passes outside. */
export function addTrains(k: KAPLAYCtx, placed: readonly Placed[]): void {
  const table = placed.find(({ item }) => item.sprite === 'train-table');
  if (table) {
    const { x, y, height } = table.bounds;
    const [left, top, right, bottom] = [x + 6, y + 6, x + 73, y + 35];
    const [width, depth] = [right - left, bottom - top];
    const length = 2 * (width + depth);
    const pointAt = (distance: number) => {
      const d = ((distance % length) + length) % length;
      if (d < width) return k.vec2(left + d, top);
      if (d < width + depth) return k.vec2(right, top + d - width);
      if (d < 2 * width + depth) return k.vec2(right - (d - width - depth), bottom);
      return k.vec2(left, bottom - (d - 2 * width - depth));
    };
    for (const frame of [0, 1, 2]) {
      const car = k.add([
        k.sprite('toy-train', { frame }),
        k.pos(pointAt(0)),
        k.anchor('center'),
        k.z(LAYER.standing + y + height + 1),
      ]);
      car.onUpdate(() => {
        const at = pointAt(k.time() * 22 - frame * 8);
        car.pos = k.vec2(Math.round(at.x), Math.round(at.y));
      });
    }
  }

  const rails = (SIDEWALK_ROW + 2) * TILE + 14;
  const streetcar = k.add([
    k.sprite('streetcar'),
    k.pos(-STREETCAR.width, rails),
    k.anchor('botleft'),
    k.z(LAYER.standing + rails),
  ]);
  streetcar.onUpdate(() => {
    const along = ((k.time() + STREETCAR.every - 6) % STREETCAR.every) * STREETCAR.speed;
    streetcar.pos.x = Math.round(along - STREETCAR.width);
  });
}

/** Daylight, dusk and lamplight, with the view from the windows to match. */
export class Lighting {
  private phase: Phase;
  private readonly night: GameObj;
  private readonly dusk: GameObj;
  private readonly k: KAPLAYCtx;

  constructor(k: KAPLAYCtx, phase: Phase) {
    this.k = k;
    this.phase = phase;
    this.night = k.add([k.sprite('night'), k.pos(0, 0), k.opacity(0), k.z(LAYER.light)]);
    this.dusk = k.add([
      k.rect(WORLD.width, WORLD.height),
      k.pos(0, 0),
      k.color(...DUSK.color),
      k.opacity(0),
      k.z(LAYER.light),
    ]);
    const goal = () => ({
      night: this.phase === 'night' ? 1 : 0,
      dusk: this.phase === 'dusk' ? DUSK.opacity : 0,
    });
    this.night.opacity = goal().night;
    this.dusk.opacity = goal().dusk;
    this.night.onUpdate(() => {
      const ease = 1 - Math.exp(-k.dt() * 3);
      this.night.opacity += (goal().night - this.night.opacity) * ease;
      this.dusk.opacity += (goal().dusk - this.dusk.opacity) * ease;
    });
    this.paintWindows();
  }

  toggle(): Phase {
    this.phase = this.phase === 'night' ? 'day' : 'night';
    this.paintWindows();
    return this.phase;
  }

  private paintWindows(): void {
    for (const pane of this.k.get('window')) pane.play(this.phase);
  }
}
