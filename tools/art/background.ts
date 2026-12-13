import { FURNITURE, footprint } from '../../src/world/furniture.ts';
import {
  COLS,
  ROWS,
  SIDEWALK_ROW,
  TILE,
  type TileKind,
  tileAt,
  WORLD,
} from '../../src/world/plan.ts';
import { Canvas, type Colour, random } from './canvas.ts';
import {
  BLUE,
  CREAM,
  GREEN,
  INK,
  PINE,
  PLUM,
  RED,
  SHADOW,
  STEEL,
  STONE,
  TEAL,
  WOOD,
} from './palette.ts';
import type { SpriteBook } from './sheet.ts';

/** Paints floors, walls, garden and street, with furniture shadows baked in. */

type Room = 's' | 'm' | 'k' | 'l' | 't';
const ROOMS: ReadonlySet<TileKind> = new Set<TileKind>(['s', 'm', 'k', 'l', 't']);

interface Wallpaper {
  readonly base: Colour;
  readonly stripe: Colour;
  readonly panel: Colour;
  readonly rail: Colour;
}

const WALLPAPER: Readonly<Record<Room, Wallpaper>> = {
  s: { base: '#8fae8b', stripe: '#9fbd98', panel: '#e9dcbc', rail: '#fff4d8' },
  m: { base: PLUM[2], stripe: PLUM[3], panel: '#553465', rail: PLUM[4] },
  k: { base: '#f0dcae', stripe: '#f7e8c4', panel: TEAL[3], rail: TEAL[4] },
  l: { base: '#d98d68', stripe: '#e39c76', panel: '#8d4c48', rail: '#f3bb92' },
  t: { base: '#4b6ea6', stripe: '#587db4', panel: '#2d477c', rail: BLUE[4] },
};

function planks(
  c: Canvas,
  x: number,
  y: number,
  col: number,
  row: number,
  tones: readonly Colour[],
) {
  const rand = random(col * 131 + row * 977);
  const [dark, mid, light] = tones as [Colour, Colour, Colour];
  for (let j = 0; j < 2; j++) {
    const top = y + j * 8;
    c.rect(x, top, TILE, 8, rand() > 0.6 ? light : mid).hline(x, top + 7, TILE, dark);
    if ((col + j + row * 2) % 3 === 0) c.vline(x + 5, top, 7, dark);
    c.hline(
      x + Math.floor(rand() * 9),
      top + 2 + Math.floor(rand() * 3),
      5,
      dark === WOOD[1] ? WOOD[2] : dark,
    );
  }
}

function floor(c: Canvas, room: Room, col: number, row: number): void {
  const [x, y] = [col * TILE, row * TILE];
  if (room === 's') planks(c, x, y, col, row, [WOOD[1], '#b97a49', '#c38652']);
  if (room === 'l') planks(c, x, y, col, row, ['#b9854f', '#d9aa69', '#e2b878']);
  if (room === 't') planks(c, x, y, col, row, ['#75606a', '#96808a', '#a18c94']);
  if (room === 'm') {
    c.rect(x, y, TILE, TILE, '#6d4a68').dither(x, y, TILE, TILE, '#745070');
    c.rect(x + 7, y + 7, 2, 2, '#8d6685');
  }
  if (room === 'k') {
    for (let j = 0; j < 2; j++) {
      for (let i = 0; i < 2; i++) {
        c.rect(x + i * 8, y + j * 8, 8, 8, (i + j) % 2 ? '#a9cbc4' : '#f3ead4');
        c.hline(x + i * 8, y + j * 8 + 7, 8, '#8fb1ac').vline(
          x + i * 8 + 7,
          y + j * 8,
          8,
          '#8fb1ac',
        );
      }
    }
  }
}

/** The room a wall face looks into: the first floor found below it. */
function roomBelow(col: number, row: number): Room | undefined {
  for (let r = row; r < row + 4; r++) {
    const kind = tileAt(col, r);
    if (ROOMS.has(kind)) return kind as Room;
    if (kind === 'g' || kind === 'p') return undefined;
  }
  return undefined;
}

function face(c: Canvas, col: number, row: number): void {
  const [x, y] = [col * TILE, row * TILE];
  const room = roomBelow(col, row);
  const top = tileAt(col, row - 1) !== '=';
  if (!room) {
    // Outside: clapboard.
    c.rect(x, y, TILE, TILE, TEAL[3]);
    for (let j = 3; j < TILE; j += 4) c.hline(x, y + j, TILE, TEAL[2]);
    c.hline(x, y, TILE, CREAM[4])
      .hline(x, y + 1, TILE, TEAL[1])
      .rect(x, y + 13, TILE, 3, STONE[2]);
    return;
  }
  const paper = WALLPAPER[room];
  c.rect(x, y, TILE, TILE, paper.base);
  for (let i = 1; i < TILE; i += 4) c.rect(x + i, y, 2, TILE, paper.stripe);
  if (top) {
    c.rect(x, y, TILE, 3, '#00000030').hline(x, y, TILE, '#00000040');
    return;
  }
  c.rect(x, y + 6, TILE, 10, paper.panel)
    .hline(x, y + 5, TILE, paper.rail)
    .hline(x, y + 6, TILE, '#00000030');
  c.vline(x + 7, y + 8, 5, '#00000028').vline(x + 8, y + 8, 5, '#ffffff22');
  c.hline(x, y + 14, TILE, paper.rail).hline(x, y + 15, TILE, '#00000060');
}

function cap(c: Canvas, col: number, row: number): void {
  const [x, y] = [col * TILE, row * TILE];
  c.rect(x, y, TILE, TILE, '#46354f');
  c.dither(x, y, TILE, TILE, '#4c3a56');
  const isCap = (dc: number, dr: number) => tileAt(col + dc, row + dr) === '#';
  if (!isCap(0, -1)) c.hline(x, y, TILE, '#8a6f8d').hline(x, y + 1, TILE, '#665069');
  if (!isCap(0, 1)) c.hline(x, y + 15, TILE, INK).hline(x, y + 14, TILE, '#7b627f');
  if (!isCap(-1, 0)) c.vline(x, y, TILE, '#7b627f');
  if (!isCap(1, 0)) c.vline(x + 15, y, TILE, INK).vline(x + 14, y, TILE, '#665069');
}

function grass(c: Canvas, col: number, row: number): void {
  const [x, y] = [col * TILE, row * TILE];
  const rand = random(col * 733 + row * 4241);
  c.rect(x, y, TILE, TILE, '#62a34f');
  for (let i = 0; i < 5; i++) {
    const [px, py] = [x + Math.floor(rand() * 14), y + Math.floor(rand() * 13)];
    c.vline(px, py, 2, '#72b559').px(px + 1, py + 1, '#4d8b48');
  }
  if (rand() > 0.9) {
    const [px, py] = [x + 4 + Math.floor(rand() * 8), y + 5 + Math.floor(rand() * 6)];
    const petal = [RED[4], '#ffffff', '#f8cf60'][Math.floor(rand() * 3)] as Colour;
    c.px(px, py - 1, petal)
      .px(px - 1, py, petal)
      .px(px + 1, py, petal)
      .px(px, py + 1, petal)
      .px(px, py, '#e3a33b');
  }
}

function outside(c: Canvas, kind: TileKind, col: number, row: number): void {
  const [x, y] = [col * TILE, row * TILE];
  if (kind === 'p' || kind === 'd') {
    c.rect(x, y, TILE, TILE, '#b7a58f');
    for (const [sx, sy, w, h] of [
      [0, 0, 9, 7],
      [10, 0, 6, 9],
      [0, 8, 6, 8],
      [7, 10, 9, 6],
    ] as const) {
      c.round(x + sx, y + sy, w, h, '#d9c8ab').hline(x + sx + 1, y + sy, w - 2, '#eadcc0');
    }
  } else if (kind === 'w') {
    c.rect(x, y, TILE, TILE, '#c3bdb8')
      .hline(x, y, TILE, '#dcd7d0')
      .vline(x + 15, y, TILE, '#a29c9c');
    c.rect(x, y + 12, TILE, 4, '#8c8790').hline(x, y + 12, TILE, '#e5e0d8');
  } else if (kind === 'r') {
    c.rect(x, y, TILE, TILE, '#57546a').dither(x, y, TILE, TILE, '#5b586e');
    const lane = row - SIDEWALK_ROW - 1;
    if (lane === 1) {
      for (const r of [0, 13])
        c.hline(x, y + r, TILE, STEEL[3]).hline(x, y + r + 1, TILE, '#3d3a50');
    }
    if (lane === 2 && col % 2) c.rect(x, y + 12, 12, 2, '#e8d9a0');
  } else {
    grass(c, col, row);
  }
}

function fence(c: Canvas): void {
  const y = (SIDEWALK_ROW - 1) * TILE + 3;
  for (let x = 0; x < WORLD.width; x += 6) {
    const col = Math.floor(x / TILE);
    if (['p', 'g'].includes(tileAt(col, SIDEWALK_ROW - 1))) continue;
    c.rect(x, y, 5, 13, INK)
      .rect(x + 1, y + 1, 3, 11, CREAM[4])
      .vline(x + 3, y + 1, 11, CREAM[2]);
    c.hline(x + 4, y + 5, 3, CREAM[3]).hline(x + 4, y + 9, 3, CREAM[2]);
  }
}

/** Trees and shrubs in the gardens either side, where nobody can walk. */
function scenery(c: Canvas, book: SpriteBook): void {
  const place = (name: string, col: number, row: number) => {
    const frame = book[name]?.frames[0];
    if (!frame) throw new Error(`No sprite called ${name}`);
    c.ellipse(col * TILE, row * TILE - 5, frame.width, 9, SHADOW);
    c.blit(frame, col * TILE, row * TILE - frame.height);
  };
  for (const [col, row] of [
    [1, 4],
    [4, 8],
    [0, 13],
    [4, 18],
    [1, 24],
    [42, 5],
    [45, 10],
    [41, 15],
    [44, 20],
    [42, 26],
  ] as const) {
    place('tree', col, row);
  }
  for (const [col, row] of [
    [5, 3],
    [2, 9],
    [5, 13],
    [2, 19],
    [5, 25],
    [41, 8],
    [44, 14],
    [41, 22],
    [11, 2],
    [22, 2],
    [33, 2],
  ] as const) {
    place('bush', col, row);
  }
}

/** Sunlight falling into the rooms from the north windows. */
function sunbeam(c: Canvas, col: number, row: number): void {
  for (let j = 0; j < 40; j++) {
    for (let i = 0; i < 24; i++)
      c.px(col * TILE + i + Math.floor(j / 3), row * TILE + j, '#fff3b81c');
  }
}

export function drawHouse(book: SpriteBook): Canvas {
  const c = new Canvas(WORLD.width, WORLD.height);
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const kind = tileAt(col, row);
      if (kind === '#') cap(c, col, row);
      else if (kind === '=') face(c, col, row);
      else if (ROOMS.has(kind)) floor(c, kind as Room, col, row);
      else outside(c, kind, col, row);

      const open = kind !== '#' && kind !== '=';
      // Walls throw a soft shadow down and to the right.
      if (open && ROOMS.has(kind)) {
        if (['#', '='].includes(tileAt(col, row - 1)))
          c.rect(col * TILE, row * TILE, TILE, 4, SHADOW);
        if (['#', '='].includes(tileAt(col - 1, row)))
          c.rect(col * TILE, row * TILE, 3, TILE, SHADOW);
      }
    }
  }
  fence(c);
  scenery(c, book);
  for (const item of FURNITURE) {
    if (item.sprite === 'window') {
      const { x, y } = footprint(item);
      sunbeam(c, x / TILE, y / TILE + 2);
    }
  }
  for (const item of FURNITURE) {
    if (item.noShadow || item.flat) continue;
    const { x, y, width, height } = footprint(item);
    c.round(x + 1, y + height - 5, width + 3, 8, SHADOW);
  }
  // A step and a brass threshold at the front door.
  for (let col = 0; col < COLS; col++) {
    for (let row = 0; row < ROWS; row++) {
      if (tileAt(col, row) === 'd' && tileAt(col, row - 1) !== 'd') {
        c.rect(col * TILE, row * TILE, TILE, TILE, PINE[1]).hline(
          col * TILE,
          row * TILE + 14,
          TILE,
          PINE[3],
        );
        c.hline(col * TILE, row * TILE + 15, TILE, GREEN[0]);
      }
    }
  }
  return c;
}
