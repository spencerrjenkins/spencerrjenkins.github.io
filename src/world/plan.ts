/**
 * The floor plan: one ASCII drawing that both the game (collision, pathfinding)
 * and the art build (walls, floors) read, so the two can never disagree.
 */

export const TILE = 16;

/** Tiles of garden and street drawn around the house. */
export const MARGIN = { left: 8, top: 3, right: 8, bottom: 5 } as const;

/**
 * `#` wall seen from above, `=` wall seen face on, `d` front door.
 * Lower-case letters are floors: s study, m music, k kitchen, l living, t trains.
 * Outside: g grass, p garden path.
 */
const HOUSE = [
  '################################',
  '#==========#=========#=========#',
  '#==========#=========#=========#',
  '#ssssssssss#mmmmmmmmm#kkkkkkkkk#',
  '#ssssssssss#mmmmmmmmm#kkkkkkkkk#',
  '#ssssssssss=mmmmmmmmm=kkkkkkkkk#',
  '#ssssssssss=mmmmmmmmm=kkkkkkkkk#',
  '#sssssssssssmmmmmmmmmmkkkkkkkkk#',
  '#sssssssssssmmmmmmmmmmkkkkkkkkk#',
  '#sssssssssssmmmmmmmmmmkkkkkkkkk#',
  '########ll#####lll#########tt###',
  '#=======ll=====lll==#======tt==#',
  '#=======ll=====lll==#======tt==#',
  '#lllllllllllllllllll#tttttttttt#',
  '#lllllllllllllllllll#tttttttttt#',
  '#lllllllllllllllllll#tttttttttt#',
  '#lllllllllllllllllll=tttttttttt#',
  '#lllllllllllllllllll=tttttttttt#',
  '#lllllllllllllllllllltttttttttt#',
  '#lllllllllllllllllllltttttttttt#',
  '#lllllllllllllllllllltttttttttt#',
  '###############dd###############',
  '===============dd===============',
  'gggggggggggggggppggggggggggggggg',
  'gggggggggggggggppppggggggggggggg',
  'gggggggggggggggppggggggggggggggg',
] as const;

export type TileKind =
  | '#'
  | '='
  | 'd'
  | 's'
  | 'm'
  | 'k'
  | 'l'
  | 't'
  | 'g'
  | 'p'
  /** Garden beyond the fence, never walkable. */
  | 'x'
  /** Sidewalk and road. */
  | 'w'
  | 'r';

export const HOUSE_COLS = HOUSE[0].length;
export const HOUSE_ROWS = HOUSE.length;
export const COLS = MARGIN.left + HOUSE_COLS + MARGIN.right;
export const ROWS = MARGIN.top + HOUSE_ROWS + MARGIN.bottom;
export const WORLD = { width: COLS * TILE, height: ROWS * TILE } as const;

/** First row of pavement below the garden. */
export const SIDEWALK_ROW = MARGIN.top + HOUSE_ROWS;

/** The kind of tile at absolute world tile coordinates. */
export function tileAt(col: number, row: number): TileKind {
  if (row === SIDEWALK_ROW) return 'w';
  if (row > SIDEWALK_ROW && row < ROWS - 1) return 'r';
  const line = HOUSE[row - MARGIN.top];
  return (line?.[col - MARGIN.left] as TileKind | undefined) ?? 'x';
}

const SOLID: ReadonlySet<TileKind> = new Set(['#', '=', 'x', 'r', 'w']);

export function isSolidTile(col: number, row: number): boolean {
  return SOLID.has(tileAt(col, row));
}

export interface Tile {
  readonly col: number;
  readonly row: number;
}

/** Converts house tile coordinates (top-left wall corner is 0,0) to world tiles. */
export function houseTile(col: number, row: number): Tile {
  return { col: col + MARGIN.left, row: row + MARGIN.top };
}
