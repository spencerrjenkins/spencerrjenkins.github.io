import { FURNITURE } from './furniture.ts';
import { COLS, houseTile, isSolidTile, ROWS, TILE, type Tile } from './plan.ts';

/** Which tiles can be walked on, and the routes between them. */
export class Grid {
  readonly cols: number;
  readonly rows: number;
  private readonly solid: Uint8Array;

  constructor(cols: number, rows: number, isSolid: (col: number, row: number) => boolean) {
    this.cols = cols;
    this.rows = rows;
    this.solid = new Uint8Array(cols * rows);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        if (isSolid(col, row)) this.solid[row * cols + col] = 1;
      }
    }
  }

  isFree(col: number, row: number): boolean {
    if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) return false;
    return this.solid[row * this.cols + col] === 0;
  }

  /** Whether a box, in world pixels, touches nothing solid. */
  isBoxFree(left: number, top: number, right: number, bottom: number): boolean {
    for (let row = Math.floor(top / TILE); row <= Math.floor(bottom / TILE); row++) {
      for (let col = Math.floor(left / TILE); col <= Math.floor(right / TILE); col++) {
        if (!this.isFree(col, row)) return false;
      }
    }
    return true;
  }

  /**
   * The shortest walk from one tile to another, excluding the start, or undefined when
   * there is none. Moves in eight directions and never cuts a corner.
   */
  findPath(from: Tile, to: Tile): Tile[] | undefined {
    if (!this.isFree(from.col, from.row) || !this.isFree(to.col, to.row)) return undefined;
    const start = from.row * this.cols + from.col;
    const goal = to.row * this.cols + to.col;
    const cost = new Map<number, number>([[start, 0]]);
    const cameFrom = new Map<number, number>();
    const open = new Map<number, number>([[start, 0]]);

    while (open.size > 0) {
      // The map is about 1,600 tiles, so a linear scan beats keeping a heap.
      let current = -1;
      let best = Number.POSITIVE_INFINITY;
      for (const [node, score] of open) if (score < best) [current, best] = [node, score];
      if (current === goal) break;
      open.delete(current);

      const col = current % this.cols;
      const row = Math.floor(current / this.cols);
      for (const [dc, dr] of STEPS) {
        if (!this.isFree(col + dc, row + dr)) continue;
        if (!this.isFree(col + dc, row) || !this.isFree(col, row + dr)) continue;
        const next = (row + dr) * this.cols + col + dc;
        const total = (cost.get(current) as number) + Math.hypot(dc, dr);
        if (total >= (cost.get(next) ?? Number.POSITIVE_INFINITY)) continue;
        cost.set(next, total);
        cameFrom.set(next, current);
        open.set(next, total + Math.hypot(to.col - col - dc, to.row - row - dr));
      }
    }

    if (!cost.has(goal)) return undefined;
    const path: Tile[] = [];
    for (let node = goal; node !== start; node = cameFrom.get(node) as number) {
      path.unshift({ col: node % this.cols, row: Math.floor(node / this.cols) });
    }
    return path;
  }

  /** The candidate with the shortest walk from `from`, if any can be reached. */
  nearest(from: Tile, candidates: readonly Tile[]): Tile | undefined {
    let best: Tile | undefined;
    let shortest = Number.POSITIVE_INFINITY;
    for (const tile of candidates) {
      const length = this.findPath(from, tile)?.length;
      if (length !== undefined && length < shortest) [best, shortest] = [tile, length];
    }
    return best;
  }
}

const STEPS = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
] as const;

/** The house, with its furniture in the way. */
export function houseGrid(): Grid {
  const blocked = new Set<string>();
  for (const { at, size, solid = true } of FURNITURE) {
    if (!solid) continue;
    const { col, row } = houseTile(at[0], at[1]);
    for (let r = 0; r < size[1]; r++) {
      for (let c = 0; c < size[0]; c++) blocked.add(`${col + c},${row + r}`);
    }
  }
  return new Grid(COLS, ROWS, (col, row) => isSolidTile(col, row) || blocked.has(`${col},${row}`));
}
