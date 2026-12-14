import { houseTile, TILE } from './plan.ts';

/**
 * Everything that stands in or hangs on the house, in house tile coordinates.
 * `at` and `size` are the footprint. Sprites are centered on it and share its bottom edge.
 */
export interface Placement {
  readonly sprite: string;
  readonly at: readonly [col: number, row: number];
  readonly size: readonly [cols: number, rows: number];
  /** Blocks walking. Defaults to true. */
  readonly solid?: boolean;
  /** Painted straight onto the wall or floor, behind everyone. */
  readonly flat?: boolean;
  /** Pixel nudge from the default position. */
  readonly nudge?: readonly [x: number, y: number];
  /** Moves the depth-sorting line, in pixels. */
  readonly sortBias?: number;
  /** Animation to loop, for sprites that have one. */
  readonly anim?: string;
  /** Casts no baked floor shadow. */
  readonly noShadow?: boolean;
}

const wall = (sprite: string, col: number, row: number, cols: number, rows = 2): Placement => ({
  sprite,
  at: [col, row],
  size: [cols, rows],
  solid: false,
  flat: true,
  noShadow: true,
});

const rug = (sprite: string, col: number, row: number, cols: number, rows: number): Placement => ({
  ...wall(sprite, col, row, cols, rows),
});

export const FURNITURE: readonly Placement[] = [
  // Study and bedroom
  wall('whiteboard', 1, 1, 2),
  wall('window', 7, 1, 2),
  rug('rug-study', 3, 5, 4, 3),
  { sprite: 'computer-desk', at: [3, 3], size: [3, 2] },
  { sprite: 'office-chair', at: [4, 5], size: [1, 1], solid: false, sortBias: 1, noShadow: true },
  { sprite: 'bookcase', at: [9, 3], size: [2, 1] },
  { sprite: 'plant-small', at: [6, 3], size: [1, 1] },
  { sprite: 'bed', at: [1, 6], size: [2, 3] },

  // Music room
  wall('poster-waves', 12, 1, 1),
  wall('poster-moon', 17, 1, 1),
  wall('window', 18, 1, 2),
  rug('rug-round', 14, 6, 4, 3),
  { sprite: 'piano', at: [14, 3], size: [3, 2] },
  { sprite: 'piano-bench', at: [15, 5], size: [1, 1], solid: false, noShadow: true },
  { sprite: 'record-player', at: [18, 3], size: [2, 1], anim: 'spin' },
  { sprite: 'guitar', at: [12, 4], size: [1, 1] },
  { sprite: 'record-crate', at: [20, 4], size: [1, 1] },
  { sprite: 'record-crate', at: [20, 5], size: [1, 1] },
  { sprite: 'speaker', at: [17, 4], size: [1, 1], nudge: [0, -10] },

  // Kitchen, where the chemistry happens
  { ...wall('periodic-table', 24, 1, 3), nudge: [-6, -5] },
  wall('window', 28, 1, 2),
  { sprite: 'fridge', at: [22, 3], size: [1, 1] },
  { sprite: 'stove', at: [23, 3], size: [1, 1], anim: 'simmer' },
  { sprite: 'kitchen-counter', at: [24, 3], size: [2, 1] },
  { sprite: 'lab-bench', at: [26, 3], size: [4, 1], anim: 'bubble' },
  { sprite: 'plant-small', at: [30, 3], size: [1, 1] },
  { sprite: 'dining-table', at: [24, 6], size: [2, 2] },
  { sprite: 'stool', at: [23, 7], size: [1, 1] },
  { sprite: 'stool', at: [26, 7], size: [1, 1] },

  // Living room
  rug('rug-living', 10, 14, 5, 4),
  { sprite: 'fireplace', at: [1, 13], size: [3, 1], anim: 'burn' },
  { sprite: 'armchair', at: [4, 14], size: [2, 1] },
  { sprite: 'bookcase', at: [5, 13], size: [2, 1], nudge: [0, -2] },
  wall('diplomas', 4, 11, 1),
  { sprite: 'television', at: [11, 13], size: [3, 1], anim: 'play' },
  { sprite: 'coffee-table', at: [11, 15], size: [3, 1], nudge: [0, -3] },
  { sprite: 'couch', at: [11, 17], size: [3, 1] },
  { sprite: 'beanbag', at: [15, 16], size: [1, 1] },
  { sprite: 'floor-lamp', at: [19, 13], size: [1, 1] },
  { sprite: 'plant-tall', at: [18, 13], size: [1, 1] },
  rug('rug-cats', 2, 17, 4, 3),
  { sprite: 'cat-tree', at: [1, 18], size: [2, 1] },
  { sprite: 'cat-bowls', at: [1, 20], size: [1, 1] },
  { sprite: 'doormat', at: [15, 20], size: [2, 1], solid: false, flat: true, noShadow: true },

  // Train room
  wall('transit-map', 21, 11, 6),
  { sprite: 'train-table', at: [23, 15], size: [5, 3] },
  { sprite: 'globe', at: [30, 14], size: [1, 1] },
  { sprite: 'crate-stack', at: [30, 19], size: [1, 2] },
  { sprite: 'plant-small', at: [21, 13], size: [1, 1] },

  // Front garden
  { sprite: 'mailbox', at: [19, 24], size: [1, 1] },
  { sprite: 'bush', at: [12, 23], size: [2, 1] },
  { sprite: 'bush', at: [19, 23], size: [2, 1] },
  { sprite: 'tree', at: [4, 25], size: [2, 1] },
  { sprite: 'tree', at: [27, 25], size: [2, 1] },
  { sprite: 'garden-bench', at: [8, 23], size: [2, 1] },
  { sprite: 'streetlamp', at: [22, 25], size: [1, 1] },
];

/** The footprint of a placement in world pixels. */
export function footprint(item: Placement) {
  const { col, row } = houseTile(item.at[0], item.at[1]);
  return {
    x: col * TILE,
    y: row * TILE,
    width: item.size[0] * TILE,
    height: item.size[1] * TILE,
  };
}

/** Where lamplight falls after dark, in house tiles, with a radius in pixels. */
export const LIGHTS: readonly { at: readonly [number, number]; radius: number }[] = [
  { at: [2.5, 13.6], radius: 88 },
  { at: [19.5, 12.5], radius: 76 },
  { at: [12.5, 13], radius: 62 },
  { at: [4.5, 3.5], radius: 66 },
  { at: [16.5, 3.5], radius: 70 },
  { at: [27.5, 3.5], radius: 78 },
  { at: [25.5, 15.5], radius: 80 },
  { at: [22.5, 23], radius: 72 },
  { at: [16, 22], radius: 48 },
];
