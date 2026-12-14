import { TILE, type Tile } from '../world/plan.ts';
import type { Facing } from '../world/spots.ts';

/** Somewhere to stand: feet a little above the bottom edge of the tile. */
export const feetAt = ({ col, row }: Tile) => ({
  x: (col + 0.5) * TILE,
  y: (row + 1) * TILE - 4,
});

export const tileUnder = ({ x, y }: { x: number; y: number }): Tile => ({
  col: Math.floor(x / TILE),
  row: Math.floor(y / TILE),
});

/** Follows a list of tiles at a steady pace. Shared by the player and the cats. */
export class Walker {
  x: number;
  y: number;
  facing: Facing = 'down';
  private path: Tile[] = [];
  private onArrive: (() => void) | undefined;
  private readonly speed: number;

  constructor(tile: Tile, speed: number) {
    ({ x: this.x, y: this.y } = feetAt(tile));
    this.speed = speed;
  }

  get tile(): Tile {
    return tileUnder(this);
  }

  get isWalking(): boolean {
    return this.path.length > 0;
  }

  follow(path: readonly Tile[], onArrive?: () => void): void {
    this.path = [...path];
    this.onArrive = onArrive;
    if (path.length === 0) this.arrive();
  }

  halt(): void {
    this.path = [];
    this.onArrive = undefined;
  }

  placeAt(tile: Tile): void {
    this.halt();
    Object.assign(this, feetAt(tile));
  }

  face(dx: number, dy: number): void {
    if (dx === 0 && dy === 0) return;
    if (Math.abs(dx) >= Math.abs(dy)) this.facing = dx > 0 ? 'right' : 'left';
    else this.facing = dy > 0 ? 'down' : 'up';
  }

  advance(seconds: number): void {
    let budget = this.speed * seconds;
    while (budget > 0 && this.path[0]) {
      const goal = feetAt(this.path[0]);
      const [dx, dy] = [goal.x - this.x, goal.y - this.y];
      const distance = Math.hypot(dx, dy);
      this.face(dx, dy);
      if (distance <= budget) {
        Object.assign(this, goal);
        budget -= distance;
        this.path.shift();
        if (this.path.length === 0) this.arrive();
      } else {
        this.x += (dx / distance) * budget;
        this.y += (dy / distance) * budget;
        budget = 0;
      }
    }
  }

  private arrive(): void {
    const done = this.onArrive;
    this.onArrive = undefined;
    done?.();
  }
}
