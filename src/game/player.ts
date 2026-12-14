import type { GameObj, KAPLAYCtx } from 'kaplay';
import type { Grid } from '../world/grid.ts';
import { houseTile, TILE, type Tile } from '../world/plan.ts';
import type { Facing, Pose } from '../world/spots.ts';
import { LAYER } from './scenery.ts';
import { Walker } from './walker.ts';

const SPEED = 84;
/** Half the width, and the height, of the box around the feet that bumps into things. */
const FEET = { half: 4, height: 5 } as const;

type Posture = Pose | 'pet' | 'walk';

export class Player {
  readonly walker: Walker;
  private readonly object: GameObj;
  private readonly petting: GameObj;
  private readonly grid: Grid;
  private readonly k: KAPLAYCtx;
  private posture: Posture = 'walk';
  private seat: { x: number; y: number } | undefined;

  constructor(k: KAPLAYCtx, grid: Grid, tile: Tile) {
    this.k = k;
    this.grid = grid;
    this.walker = new Walker(tile, SPEED);
    const common = () => [k.pos(0, 0), k.anchor('bot'), k.z(0)] as const;
    this.object = k.add([k.sprite('spencer', { anim: 'idle-down' }), ...common()]);
    this.petting = k.add([k.sprite('spencer-pet', { anim: 'pet' }), ...common()]);
    this.petting.hidden = true;
  }

  /** Where the camera should look. */
  get position(): { x: number; y: number } {
    return this.seat ?? this.walker;
  }

  get isBusy(): boolean {
    return this.posture !== 'walk';
  }

  walkTo(path: readonly Tile[], onArrive?: () => void): void {
    this.standUp();
    this.walker.follow(path, onArrive);
  }

  /** Takes up a pose at a station. `seat` is where the feet go, in house tiles. */
  settle(pose: Pose | 'pet', facing: Facing, seat?: readonly [number, number]): void {
    this.walker.halt();
    this.walker.facing = facing;
    this.posture = pose;
    if (seat) {
      const corner = houseTile(0, 0);
      this.seat = { x: (corner.col + seat[0]) * TILE, y: (corner.row + seat[1]) * TILE };
    }
  }

  standUp(): void {
    this.posture = 'walk';
    this.seat = undefined;
  }

  update(direction: readonly [number, number]): void {
    const { k, walker } = this;
    const [dx, dy] = direction;
    const steering = !this.isBusy && (dx !== 0 || dy !== 0);
    if (steering) {
      walker.halt();
      this.slide(dx * SPEED * k.dt(), dy * SPEED * k.dt());
      walker.face(dx, dy);
    } else {
      walker.advance(k.dt());
    }
    this.draw(steering || walker.isWalking);
  }

  /** Moves one axis at a time, so walking into a wall at an angle slides along it. */
  private slide(dx: number, dy: number): void {
    const fits = (x: number, y: number) =>
      this.grid.isBoxFree(x - FEET.half, y - FEET.height, x + FEET.half, y);
    const { walker } = this;
    if (fits(walker.x + dx, walker.y)) walker.x += dx;
    if (fits(walker.x, walker.y + dy)) walker.y += dy;
  }

  private draw(moving: boolean): void {
    const { k, walker, posture } = this;
    const { x, y } = this.position;
    const isPetting = posture === 'pet';
    const active = isPetting ? this.petting : this.object;
    this.object.hidden = isPetting;
    this.petting.hidden = !isPetting;
    active.pos = k.vec2(Math.round(x), Math.round(y));
    active.z = LAYER.standing + y;
    active.flipX = walker.facing === 'left';
    if (isPetting) return;

    const side = walker.facing === 'left' || walker.facing === 'right' ? 'side' : walker.facing;
    const anim =
      posture === 'sit-up' || posture === 'sit-down'
        ? posture
        : `${moving && posture === 'walk' ? 'walk' : 'idle'}-${side}`;
    if (this.object.getCurAnim()?.name !== anim) this.object.play(anim);
  }
}
