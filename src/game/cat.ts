import type { GameObj, KAPLAYCtx } from 'kaplay';
import type { Grid } from '../world/grid.ts';
import { houseTile, type Tile } from '../world/plan.ts';
import { LAYER } from './scenery.ts';
import { Walker } from './walker.ts';

/** Tiles the wandering cat considers its own: the living room. */
const TERRITORY = { from: houseTile(1, 14), to: houseTile(18, 20) } as const;

export class Cat {
  readonly walker: Walker;
  readonly object: GameObj;
  private readonly wanders: boolean;
  private readonly grid: Grid;
  private readonly k: KAPLAYCtx;
  private pause = 2;
  private held = false;

  constructor(k: KAPLAYCtx, grid: Grid, sprite: string, tile: Tile, wanders: boolean) {
    this.k = k;
    this.grid = grid;
    this.wanders = wanders;
    this.walker = new Walker(tile, 26);
    this.object = k.add([
      k.sprite(sprite, { anim: wanders ? 'sit' : 'sleep' }),
      k.pos(this.walker.x, this.walker.y),
      k.anchor('bot'),
      k.z(0),
    ]);
    this.object.onUpdate(() => this.update());
    if (!wanders) k.loop(2.2, () => !this.held && this.dream());
  }

  /** Stops and waits to be petted. */
  hold(): void {
    this.held = true;
    this.walker.halt();
    this.play('sit');
  }

  /** Turns to face someone and enjoys the attention. */
  enjoy(x: number): void {
    this.walker.facing = x > this.walker.x ? 'right' : 'left';
    this.play('happy');
  }

  release(): void {
    this.held = false;
    this.pause = 3;
    this.play(this.wanders ? 'sit' : 'sleep');
  }

  private play(anim: string): void {
    if (this.object.getCurAnim()?.name !== anim) this.object.play(anim);
  }

  private update(): void {
    const { k, walker } = this;
    if (this.wanders && !this.held) {
      if (walker.isWalking) walker.advance(k.dt());
      else {
        this.pause -= k.dt();
        if (this.pause <= 0) this.wander();
      }
      this.play(walker.isWalking ? 'walk' : 'sit');
    }
    this.object.pos = k.vec2(Math.round(walker.x), Math.round(walker.y));
    this.object.z = LAYER.standing + walker.y;
    if (walker.facing === 'left') this.object.flipX = true;
    if (walker.facing === 'right') this.object.flipX = false;
  }

  private wander(): void {
    const { k } = this;
    this.pause = k.rand(3, 8);
    const goal = {
      col: k.randi(TERRITORY.from.col, TERRITORY.to.col + 1),
      row: k.randi(TERRITORY.from.row, TERRITORY.to.row + 1),
    };
    const path = this.grid.findPath(this.walker.tile, goal);
    if (path) this.walker.follow(path);
  }

  private dream(): void {
    floatIcon(this.k, 'zed', this.walker.x + 6, this.walker.y - 10);
  }
}

/** A little picture that drifts upward and fades. */
export function floatIcon(k: KAPLAYCtx, sprite: string, x: number, y: number): void {
  const icon = k.add([
    k.sprite(sprite),
    k.pos(x, y),
    k.anchor('center'),
    k.opacity(1),
    k.z(LAYER.icons),
  ]);
  const drift = k.rand(-5, 5);
  icon.onUpdate(() => {
    icon.pos = icon.pos.add(drift * k.dt(), -14 * k.dt());
    icon.opacity -= k.dt() * 0.7;
    if (icon.opacity <= 0) icon.destroy();
  });
}
