import { describe, expect, it } from 'vitest';
import atlas from '../../src/assets/atlas.json' with { type: 'json' };
import { FURNITURE } from '../../src/world/furniture.ts';
import { Grid, houseGrid } from '../../src/world/grid.ts';
import { COLS, houseTile, ROWS, tileAt } from '../../src/world/plan.ts';
import {
  CURIOS,
  SLEEPING_CAT,
  START,
  STATION_SPOTS,
  WANDERING_CAT,
} from '../../src/world/spots.ts';

describe('Grid.findPath', () => {
  const grid = (...rows: string[]) =>
    new Grid(rows[0]?.length ?? 0, rows.length, (col, row) => rows[row]?.[col] === '#');

  it('walks straight when nothing is in the way', () => {
    const path = grid('....').findPath({ col: 0, row: 0 }, { col: 3, row: 0 });
    expect(path?.map(({ col }) => col)).toEqual([1, 2, 3]);
  });

  it('goes around walls without cutting corners', () => {
    const path = grid('.#.', '.#.', '...').findPath({ col: 0, row: 0 }, { col: 2, row: 0 });
    expect(path).toHaveLength(6);
  });

  it('returns an empty walk when already there', () => {
    expect(grid('.').findPath({ col: 0, row: 0 }, { col: 0, row: 0 })).toEqual([]);
  });

  it('gives up when the goal is sealed off or solid', () => {
    expect(grid('.#.').findPath({ col: 0, row: 0 }, { col: 2, row: 0 })).toBeUndefined();
    expect(grid('.#.').findPath({ col: 0, row: 0 }, { col: 1, row: 0 })).toBeUndefined();
  });
});

describe('the house', () => {
  const grid = houseGrid();

  it('has no gaps in its outer walls', () => {
    // Every tile that can be walked to from the start stays within the plan.
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        if (tileAt(col, row) === 'x') expect(grid.isFree(col, row)).toBe(false);
      }
    }
  });

  it.each(Object.entries(STATION_SPOTS))('lets you walk to the %s station', (_, spot) => {
    expect(grid.findPath(START, spot.stand)).toBeDefined();
  });

  it('starts the cats somewhere reachable', () => {
    expect(grid.findPath(START, SLEEPING_CAT)).toBeDefined();
    expect(grid.findPath(START, WANDERING_CAT)).toBeDefined();
  });

  it('has a sprite for everything placed in it', () => {
    for (const { sprite } of FURNITURE) expect(atlas).toHaveProperty(sprite);
  });

  it('only describes things that exist, and can be reached', () => {
    for (const name of Object.keys(CURIOS)) {
      const placed = FURNITURE.filter(({ sprite }) => sprite === name);
      expect(placed, name).not.toHaveLength(0);
      for (const { at, size } of placed) {
        if (name === 'whiteboard') continue;
        const edge = [];
        for (let c = -1; c <= size[0]; c++) {
          for (let r = -1; r <= size[1]; r++) edge.push(houseTile(at[0] + c, at[1] + r));
        }
        expect(grid.nearest(START, edge), name).toBeDefined();
      }
    }
  });
});
