import { type Canvas, type Colour, random, sprite } from '../canvas.ts';
import {
  BLUE,
  CREAM,
  DARKWOOD,
  GOLD,
  GREEN,
  INK,
  PINE,
  PLUM,
  type Ramp,
  RED,
  STEEL,
  STONE,
  TEAL,
  WOOD,
} from '../palette.ts';
import { loop, type SpriteBook, still } from '../sheet.ts';

/** A box seen from above and in front: a lit top, a darker front, an inked edge. */
export function box(
  c: Canvas,
  x: number,
  y: number,
  w: number,
  top: number,
  front: number,
  ramp: Ramp,
): void {
  c.round(x, y, w, top + front, INK);
  c.rect(x + 1, y + 1, w - 2, top - 1, ramp[3]);
  c.hline(x + 1, y + 1, w - 2, ramp[4]);
  c.rect(x + 1, y + top, w - 2, front - 1, ramp[2]);
  c.hline(x + 1, y + top, w - 2, ramp[1]);
  c.vline(x + w - 2, y + top, front - 1, ramp[1]);
  c.hline(x + 1, y + top + front - 2, w - 2, ramp[1]);
}

/** Horizontal wood grain flecks. */
function grain(
  c: Canvas,
  x: number,
  y: number,
  w: number,
  h: number,
  colour: Colour,
  seed: number,
) {
  const rand = random(seed);
  for (let i = 0; i < (w * h) / 26; i++) {
    const length = 2 + Math.floor(rand() * 4);
    c.hline(x + Math.floor(rand() * (w - length)), y + Math.floor(rand() * h), length, colour);
  }
}

const SPINES: readonly Ramp[] = [RED, TEAL, GOLD, BLUE, PLUM, GREEN, CREAM];

/** A row of books of varying height standing on a shelf. */
function books(c: Canvas, x: number, y: number, w: number, h: number, seed: number): void {
  const rand = random(seed);
  let left = x;
  while (left < x + w - 1) {
    const width = Math.min(2 + Math.floor(rand() * 2), x + w - left);
    const tall = h - Math.floor(rand() * 3);
    const ramp = SPINES[Math.floor(rand() * SPINES.length)] as Ramp;
    c.rect(left, y + h - tall, width, tall, ramp[2]);
    c.vline(left, y + h - tall, tall, ramp[3]);
    c.hline(left, y + h - tall + 2, width, ramp[4]);
    left += width + (rand() > 0.82 ? 1 : 0);
  }
}

function drawer(c: Canvas, x: number, y: number, w: number, h: number, ramp: Ramp): void {
  c.frame(x, y, w, h, ramp[1]);
  c.hline(x + 1, y + 1, w - 2, ramp[3]);
  c.hline(x + Math.floor(w / 2) - 1, y + Math.floor(h / 2), 3, GOLD[3]);
}

const computerDesk = sprite(48, 44, (c) => {
  box(c, 0, 18, 48, 12, 14, WOOD);
  grain(c, 2, 20, 44, 9, WOOD[2], 3);
  // Knee hole, with drawers on either side.
  c.rect(15, 32, 18, 11, DARKWOOD[0]);
  drawer(c, 3, 32, 11, 5, WOOD);
  drawer(c, 3, 37, 11, 5, WOOD);
  drawer(c, 34, 32, 11, 9, WOOD);
  // Monitor.
  c.rect(21, 18, 6, 4, STEEL[1]).hline(18, 21, 12, STEEL[0]);
  c.round(10, 0, 28, 19, INK).rect(11, 1, 26, 17, STEEL[1]).hline(12, 1, 24, STEEL[2]);
  c.rect(13, 3, 22, 13, '#12233a');
  const code: [number, number, number, Colour][] = [
    [14, 4, 5, TEAL[4]],
    [16, 6, 9, GOLD[3]],
    [18, 8, 6, BLUE[4]],
    [25, 8, 5, RED[3]],
    [18, 10, 10, TEAL[3]],
    [16, 12, 4, GOLD[3]],
    [14, 14, 3, TEAL[4]],
  ];
  for (const [x, y, w, colour] of code) c.hline(x, y, w, colour);
  c.px(18, 14, CREAM[4]);
  // Second, upright screen with a little map on it.
  c.round(39, 5, 8, 15, INK).rect(40, 6, 6, 12, '#173b4a');
  c.line(41, 16, 44, 8, RED[3]).line(41, 9, 44, 14, GOLD[3]);
  // Keyboard, mouse, mug and sticky notes.
  c.round(16, 23, 16, 5, INK).rect(17, 24, 14, 3, STEEL[4]);
  c.dither(17, 24, 14, 3, STEEL[3]);
  c.rect(34, 24, 3, 4, INK).rect(34, 24, 2, 3, CREAM[4]);
  c.round(3, 20, 6, 7, INK).rect(4, 21, 4, 5, RED[2]).hline(4, 21, 4, DARKWOOD[0]).px(9, 23, INK);
  c.rect(5, 14, 4, 4, GOLD[4]).hline(5, 15, 3, GOLD[2]);
});

const officeChair = sprite(18, 20, (c) => {
  c.hline(3, 18, 12, INK).rect(8, 14, 2, 5, STEEL[1]);
  c.px(3, 19, INK).px(9, 19, INK).px(14, 19, INK);
  c.round(1, 8, 16, 8, INK).rect(2, 9, 14, 6, PLUM[1]).hline(2, 14, 14, PLUM[0]);
  c.round(2, 1, 14, 12, INK).round(3, 2, 12, 10, PLUM[2]);
  c.hline(4, 2, 10, PLUM[3]).hline(4, 10, 10, PLUM[1]).hline(4, 6, 10, PLUM[1]);
});

const bookcase = sprite(32, 44, (c) => {
  box(c, 0, 0, 32, 6, 38, DARKWOOD);
  for (const [i, y] of [8, 19, 30].entries()) {
    c.rect(2, y, 28, 10, DARKWOOD[0]);
    books(c, 3, y + 1, i === 1 ? 15 : 26, 9, 11 + i * 7);
    c.hline(2, y + 10, 28, DARKWOOD[3]);
  }
  // A molecule model where the books run out.
  c.line(21, 26, 25, 22, STEEL[4]).line(25, 22, 28, 26, STEEL[4]);
  c.rect(20, 25, 3, 3, RED[3]).rect(24, 21, 3, 3, BLUE[4]).rect(27, 25, 3, 3, RED[3]);
});

const bed = sprite(32, 56, (c) => {
  c.round(0, 0, 32, 18, INK).rect(1, 1, 30, 16, WOOD[2]).hline(1, 1, 30, WOOD[4]);
  c.rect(4, 5, 24, 9, WOOD[1]);
  c.round(0, 13, 32, 43, INK).rect(1, 14, 30, 40, CREAM[3]);
  c.round(5, 15, 22, 11, CREAM[1]).round(5, 14, 22, 11, CREAM[4]).hline(9, 21, 14, CREAM[2]);
  // Quilt of transit-map coloured squares.
  c.rect(1, 27, 30, 23, BLUE[2]);
  const patch = [TEAL, BLUE, GOLD, PLUM];
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 4; i++) {
      const ramp = patch[(i + j * 3) % 4] as Ramp;
      c.rect(2 + i * 7, 31 + j * 6, 7, 6, ramp[2]).hline(2 + i * 7, 31 + j * 6, 7, ramp[3]);
      c.px(5 + i * 7, 34 + j * 6, ramp[4]);
    }
  }
  c.rect(1, 27, 30, 4, CREAM[4]).hline(1, 30, 30, CREAM[2]);
  c.rect(1, 49, 30, 6, WOOD[2]).hline(1, 49, 30, WOOD[4]).hline(1, 54, 30, WOOD[1]);
});

const plant = (c: Canvas, x: number, y: number, size: number, seed: number) => {
  const rand = random(seed);
  for (let i = 0; i < size * 3; i++) {
    const angle = rand() * Math.PI * 2;
    const reach = rand() * size * 0.62;
    const px = Math.round(x + Math.cos(angle) * reach);
    const py = Math.round(y + Math.sin(angle) * reach * 1.1);
    const shade = GREEN[py < y - size / 4 ? 3 : py > y + size / 4 ? 1 : 2] as Colour;
    c.ellipse(px - 2, py - 1, 5, 4, shade).px(px - 1, py - 1, GREEN[py < y ? 4 : 3]);
  }
};

const pot = (c: Canvas, x: number, y: number, w: number, h: number, ramp: Ramp) => {
  c.round(x, y, w, h, INK).rect(x + 1, y + 1, w - 2, h - 2, ramp[2]);
  c.rect(x + 1, y + 1, w - 2, 2, ramp[3]).vline(x + w - 2, y + 2, h - 3, ramp[1]);
};

const plantTall = sprite(20, 36, (c) => {
  c.vline(9, 14, 12, WOOD[1]).vline(10, 14, 12, WOOD[2]);
  plant(c, 10, 11, 12, 5);
  c.outline(INK);
  pot(c, 4, 25, 12, 11, CREAM);
});

const plantSmall = sprite(16, 24, (c) => {
  plant(c, 8, 9, 9, 21);
  c.outline(INK);
  pot(c, 3, 14, 10, 10, RED);
});

const fridge = sprite(18, 42, (c) => {
  box(c, 0, 0, 18, 6, 36, STEEL);
  c.rect(1, 6, 16, 34, STEEL[4]).vline(16, 6, 34, STEEL[3]).hline(1, 18, 16, STEEL[2]);
  c.vline(3, 10, 6, STEEL[1]).vline(3, 21, 8, STEEL[1]);
  // Magnets and a postcard.
  c.rect(8, 9, 5, 4, BLUE[3]).hline(8, 12, 5, GREEN[3]).px(10, 8, RED[2]);
  c.rect(7, 22, 3, 3, GOLD[2])
    .rect(12, 26, 2, 2, RED[3])
    .rect(9, 30, 4, 5, CREAM[4])
    .px(11, 30, TEAL[2]);
});

const cabinet = (c: Canvas, w: number) => {
  box(c, 0, 10, w, 8, 18, CREAM);
  c.rect(1, 11, w - 2, 6, STONE[4])
    .hline(1, 11, w - 2, '#f3ece0')
    .hline(1, 17, w - 2, STONE[2]);
  c.rect(1, 18, w - 2, 16, TEAL[2]).hline(1, 34, w - 2, TEAL[1]);
  for (let x = 2; x < w - 8; x += 14) {
    const width = Math.min(13, w - x - 2);
    c.frame(x, 19, width, 14, TEAL[1]).hline(x + 1, 20, width - 2, TEAL[3]);
    c.vline(x + width - 3, 24, 4, GOLD[3]);
  }
};

const stove = [0, 1, 2].map((frame) =>
  sprite(18, 40, (c) => {
    box(c, 0, 12, 18, 10, 18, STEEL);
    c.rect(1, 13, 16, 8, STEEL[0]).ellipse(2, 15, 6, 4, STEEL[1]).ellipse(10, 15, 6, 4, RED[2]);
    c.rect(1, 22, 16, 16, STEEL[3]).hline(1, 22, 16, STEEL[4]);
    for (const x of [3, 7, 11]) c.rect(x, 23, 2, 2, STEEL[0]);
    c.round(3, 27, 12, 9, STEEL[0]).rect(5, 29, 8, 5, GOLD[1]).hline(5, 29, 8, GOLD[2]);
    // A pot of something, steaming.
    c.round(9, 10, 8, 7, INK).rect(10, 11, 6, 5, RED[2]).hline(10, 11, 6, RED[4]);
    const steam = [
      [12, 6, 14, 3],
      [13, 7, 11, 4],
      [11, 5, 13, 1],
    ][frame] as number[];
    c.rect(steam[0] as number, steam[1] as number, 2, 2, '#ffffffa0');
    c.rect(steam[2] as number, steam[3] as number, 2, 2, '#ffffff60');
  }),
);

const kitchenCounter = sprite(32, 36, (c) => {
  cabinet(c, 32);
  c.round(5, 11, 14, 6, STEEL[1]).rect(6, 12, 12, 4, STEEL[3]).rect(7, 13, 10, 3, STEEL[2]);
  c.vline(11, 5, 7, STEEL[4]).hline(11, 5, 4, STEEL[4]).px(14, 6, STEEL[4]);
  c.round(23, 6, 6, 8, INK).rect(24, 7, 4, 6, CREAM[4]).px(25, 5, GREEN[3]).px(26, 4, GREEN[4]);
});

const labBench = [0, 1, 2, 3].map((frame) =>
  sprite(64, 42, (c) => {
    box(c, 0, 18, 64, 10, 14, STEEL);
    c.rect(1, 19, 62, 8, STEEL[1]).hline(1, 19, 62, STEEL[2]);
    for (const x of [3, 23, 43]) drawer(c, x, 30, 18, 9, STEEL);
    // Microscope.
    c.rect(4, 23, 10, 2, INK).rect(11, 12, 2, 11, INK).line(6, 9, 11, 15, INK);
    c.line(7, 9, 12, 15, STEEL[4]).line(6, 10, 10, 15, STEEL[3]).hline(5, 19, 7, STEEL[4]);
    // Flask over a burner.
    c.line(21, 25, 23, 18, STEEL[3]).line(32, 25, 30, 18, STEEL[3]).hline(20, 18, 13, STEEL[3]);
    c.rect(26, 21 + (frame % 2), 2, 4, GOLD[3])
      .px(26, 20, GOLD[4])
      .rect(25, 24, 4, 2, INK);
    c.rect(25, 4, 4, 5, '#d9f2ee').round(21, 8, 12, 10, '#d9f2ee').round(22, 11, 10, 6, GREEN[3]);
    c.hline(23, 11, 8, GREEN[4]).vline(22, 10, 4, '#ffffff');
    c.px(24 + frame, 15 - frame, '#f4ffd0').px(29 - frame, 13 - (frame % 3), '#f4ffd0');
    // Condenser tube into a beaker.
    c.line(29, 6, 39, 10, '#d9f2ee').line(29, 7, 39, 11, BLUE[4]);
    c.rect(38, 14, 8, 10, '#d9f2ee').rect(39, 18, 6, 5, BLUE[3]).hline(39, 18, 6, BLUE[4]);
    if (frame > 1) c.px(40, 11 + frame, BLUE[4]);
    // Test tubes.
    c.rect(49, 20, 13, 5, WOOD[2]).hline(49, 20, 13, WOOD[4]);
    for (const [i, ramp] of [RED, GOLD, PLUM].entries()) {
      c.rect(50 + i * 4, 13, 3, 9, '#d9f2ee').rect(50 + i * 4, 17, 3, 5, ramp[3]);
    }
  }),
);

const diningTable = sprite(34, 36, (c) => {
  c.rect(4, 22, 4, 13, INK).rect(5, 22, 2, 12, PINE[1]);
  c.rect(26, 22, 4, 13, INK).rect(27, 22, 2, 12, PINE[1]);
  box(c, 0, 2, 34, 20, 6, PINE);
  grain(c, 2, 4, 30, 16, PINE[2], 8);
  // Breakfast, and a half finished crossword.
  c.ellipse(5, 7, 10, 8, INK).ellipse(6, 8, 8, 6, CREAM[4]).ellipse(8, 9, 4, 3, GOLD[3]);
  c.rect(19, 8, 9, 10, CREAM[4]).dither(20, 11, 7, 6, STEEL[1]).hline(20, 9, 6, STEEL[0]);
  c.round(16, 5, 4, 5, INK).rect(17, 6, 2, 3, BLUE[3]);
});

const stool = sprite(14, 18, (c) => {
  c.vline(3, 8, 9, INK).vline(10, 8, 9, INK).hline(3, 13, 8, INK);
  c.ellipse(0, 2, 14, 9, INK).ellipse(1, 3, 12, 6, RED[3]).ellipse(3, 3, 7, 3, RED[4]);
});

const fireplace = [0, 1, 2, 3].map((frame) =>
  sprite(48, 52, (c) => {
    c.round(0, 8, 48, 44, INK).rect(1, 9, 46, 42, STONE[2]);
    for (let j = 0; j < 7; j++) {
      const y = 10 + j * 6;
      c.hline(1, y + 5, 46, STONE[1]);
      for (let x = (j % 2) * 5 + 2; x < 46; x += 10) {
        c.vline(x, y, 5, STONE[1]).hline(x + 1, y, 7, STONE[3]);
      }
    }
    c.round(0, 4, 48, 7, INK).rect(1, 5, 46, 4, DARKWOOD[3]).hline(1, 5, 46, DARKWOOD[4]);
    // Mantel: a clock, a candle and a framed photo.
    c.round(20, 0, 8, 6, INK).rect(21, 1, 6, 4, GOLD[3]).px(23, 2, INK).px(24, 3, INK);
    c.vline(8, 1, 4, CREAM[4]).px(8, 0, GOLD[3]).rect(36, 0, 6, 5, INK).rect(37, 1, 4, 3, BLUE[4]);
    c.round(10, 22, 28, 30, INK).rect(11, 24, 26, 26, '#1b0f1c');
    c.rect(10, 47, 28, 4, STONE[1]);
    c.rect(14, 43, 20, 4, DARKWOOD[1])
      .hline(14, 43, 20, DARKWOOD[3])
      .rect(17, 41, 14, 3, DARKWOOD[2]);
    const heights = [
      [5, 9, 13, 10, 6],
      [7, 12, 10, 12, 5],
      [4, 10, 14, 8, 7],
      [6, 13, 11, 13, 4],
    ][frame] as number[];
    for (const [i, h] of heights.entries()) {
      const x = 15 + i * 4;
      c.round(x - 1, 43 - h, 5, h, RED[3]);
      c.round(x, 43 - Math.floor(h * 0.7), 3, Math.floor(h * 0.7), GOLD[3]);
      c.rect(x + 1, 43 - Math.floor(h * 0.35), 1, Math.floor(h * 0.35), GOLD[4]);
    }
  }),
);

const armchair = sprite(26, 28, (c) => {
  c.round(3, 0, 20, 20, INK).round(4, 1, 18, 18, RED[2]).hline(6, 1, 14, RED[3]);
  c.vline(13, 3, 10, RED[1]).px(9, 6, RED[1]).px(17, 6, RED[1]);
  c.round(0, 9, 7, 18, INK).rect(1, 10, 5, 15, RED[2]).rect(1, 10, 5, 3, RED[3]);
  c.round(19, 9, 7, 18, INK).rect(20, 10, 5, 15, RED[2]).rect(20, 10, 5, 3, RED[3]);
  c.rect(6, 15, 14, 12, INK).rect(7, 15, 12, 6, RED[3]).hline(7, 15, 12, RED[4]);
  c.rect(7, 21, 12, 5, RED[1]);
});

const television = [0, 1, 2, 3].map((frame) =>
  sprite(48, 42, (c) => {
    box(c, 0, 26, 48, 6, 10, DARKWOOD);
    c.rect(4, 34, 12, 5, DARKWOOD[0]).rect(32, 34, 12, 5, DARKWOOD[0]);
    c.rect(6, 36, 8, 3, STEEL[3])
      .px(12, 37, RED[3])
      .rect(34, 35, 2, 4, TEAL[3])
      .rect(37, 35, 2, 4, GOLD[2]);
    c.rect(21, 25, 6, 3, STEEL[0]);
    c.round(3, 0, 42, 27, INK).rect(5, 2, 38, 22, BLUE[0]);
    // A small 3D room with a figure hopping about in it.
    c.rect(5, 2, 38, 12, PLUM[2]).rect(5, 14, 38, 10, PINE[2]);
    c.line(5, 24, 14, 14, PINE[1]).line(42, 24, 33, 14, PINE[1]).hline(14, 14, 20, PLUM[0]);
    c.rect(28, 11, 9, 6, TEAL[2]).hline(28, 11, 9, TEAL[3]);
    const x = [12, 16, 20, 16][frame] as number;
    const y = [14, 12, 14, 12][frame] as number;
    c.rect(x, y, 4, 5, RED[3])
      .rect(x, y - 4, 4, 4, '#f3c199')
      .hline(x, y - 4, 4, GOLD[2]);
    c.line(6, 3, 10, 3, '#ffffff70').px(44, 25, TEAL[4]);
  }),
);

const coffeeTable = sprite(40, 20, (c) => {
  c.rect(3, 12, 3, 8, INK).rect(34, 12, 3, 8, INK);
  box(c, 0, 1, 40, 10, 5, WOOD);
  grain(c, 2, 3, 36, 7, WOOD[2], 14);
  c.rect(6, 3, 8, 6, TEAL[2]).hline(6, 3, 8, TEAL[4]).hline(6, 9, 8, CREAM[4]);
  c.round(25, 4, 9, 5, INK).rect(26, 5, 7, 3, STEEL[3]).px(27, 6, INK).px(31, 6, RED[3]);
});

const couch = sprite(52, 30, (c) => {
  // Seen from behind: the seat cushions peek over the backrest.
  c.round(3, 0, 46, 12, INK)
    .rect(4, 1, 44, 8, TEAL[3])
    .hline(4, 1, 44, TEAL[4])
    .vline(26, 1, 8, TEAL[1]);
  c.round(34, 1, 9, 7, GOLD[1]).round(34, 1, 8, 6, GOLD[3]);
  c.round(0, 4, 7, 24, INK).rect(1, 5, 5, 21, TEAL[2]).rect(1, 5, 5, 3, TEAL[3]);
  c.round(45, 4, 7, 24, INK).rect(46, 5, 5, 21, TEAL[2]).rect(46, 5, 5, 3, TEAL[3]);
  c.round(4, 8, 44, 20, INK).rect(5, 9, 42, 17, TEAL[2]).rect(5, 9, 42, 3, TEAL[3]);
  c.hline(5, 24, 42, TEAL[1]).vline(26, 12, 14, TEAL[1]);
  c.rect(3, 28, 3, 2, INK).rect(46, 28, 3, 2, INK);
});

const beanbag = sprite(20, 18, (c) => {
  c.ellipse(0, 3, 20, 15, INK).ellipse(1, 4, 18, 13, GOLD[2]).ellipse(3, 2, 13, 10, GOLD[3]);
  c.ellipse(5, 3, 7, 4, GOLD[4]).line(10, 8, 14, 15, GOLD[1]);
});

const floorLamp = sprite(16, 42, (c) => {
  c.vline(7, 12, 27, INK)
    .vline(8, 12, 27, GOLD[1])
    .ellipse(3, 37, 10, 5, INK)
    .hline(5, 38, 6, GOLD[2]);
  c.rect(4, 1, 8, 1, INK);
  for (let j = 0; j < 11; j++) {
    const half = 4 + Math.floor(j / 3);
    c.hline(8 - half, 2 + j, half * 2, j > 8 ? GOLD[2] : GOLD[4]);
    c.px(8 - half - 1, 2 + j, INK).px(8 + half, 2 + j, INK);
  }
  c.hline(1, 13, 14, INK);
});

const catTree = sprite(34, 56, (c) => {
  box(c, 0, 44, 34, 7, 5, CREAM);
  for (const [x, y, h] of [
    [6, 24, 24],
    [24, 10, 38],
  ] as const) {
    c.rect(x, y, 6, h, INK).rect(x + 1, y, 4, h, PINE[3]);
    for (let j = y; j < y + h; j += 2) c.hline(x + 1, j, 4, PINE[1]);
  }
  c.round(14, 2, 20, 12, INK).round(15, 3, 18, 10, PLUM[3]).ellipse(17, 4, 14, 5, PLUM[1]);
  c.round(0, 18, 20, 11, INK).round(1, 19, 18, 9, PLUM[3]).hline(2, 19, 16, PLUM[4]);
  c.vline(19, 14, 8, STEEL[3]).ellipse(17, 21, 5, 5, RED[3]).px(18, 22, RED[4]);
});

const catBowls = sprite(16, 9, (c) => {
  for (const [x, fill] of [
    [0, WOOD[2]],
    [8, BLUE[4]],
  ] as const) {
    c.round(x, 2, 8, 6, INK)
      .rect(x + 1, 3, 6, 4, STEEL[3])
      .hline(x + 1, 3, 6, fill);
  }
});

const trainTable = sprite(80, 56, (c) => {
  box(c, 0, 0, 80, 42, 14, WOOD);
  c.rect(2, 2, 76, 38, GREEN[2]);
  const rand = random(77);
  for (let i = 0; i < 90; i++) {
    c.px(3 + rand() * 73, 3 + rand() * 35, GREEN[rand() > 0.5 ? 3 : 1]);
  }
  // A bay along the right-hand side, with a bridge over it.
  c.ellipse(50, 12, 20, 17, BLUE[3])
    .ellipse(52, 14, 14, 10, BLUE[4])
    .dither(52, 18, 14, 5, BLUE[3]);
  // Track: sleepers first, then rails.
  const oval = (inset: number, colour: Colour, dashed: boolean) => {
    const [x0, y0, x1, y1] = [5 + inset, 5 + inset, 74 - inset, 36 - inset];
    for (let x = x0 + 4; x <= x1 - 4; x++) {
      if (dashed && x % 3) continue;
      c.px(x, y0, colour).px(x, y1, colour);
    }
    for (let y = y0 + 4; y <= y1 - 4; y++) {
      if (dashed && y % 3) continue;
      c.px(x0, y, colour).px(x1, y, colour);
    }
    if (dashed) return;
    for (const [x, y, sx, sy] of [
      [x0, y0, 1, 1],
      [x1, y0, -1, 1],
      [x0, y1, 1, -1],
      [x1, y1, -1, -1],
    ] as const) {
      c.line(x, y + 3 * sy, x + 3 * sx, y, colour);
    }
  };
  for (const inset of [0, 1, 2]) oval(inset, DARKWOOD[1], true);
  oval(0, STEEL[3], false);
  oval(2, STEEL[3], false);
  // Town, hills, trees and a station.
  for (const [x, y, h, ramp] of [
    [13, 14, 12, CREAM],
    [19, 10, 16, STEEL],
    [25, 16, 10, RED],
  ] as const) {
    c.rect(x, y, 6, h, INK)
      .rect(x + 1, y + 1, 4, h - 2, ramp[3])
      .dither(x + 1, y + 3, 4, h - 5, ramp[1]);
  }
  c.ellipse(33, 13, 15, 12, GREEN[1]).ellipse(34, 13, 11, 8, GREEN[3]);
  for (const [x, y] of [
    [35, 26],
    [41, 27],
    [12, 28],
    [46, 10],
  ] as const) {
    c.ellipse(x, y, 5, 5, GREEN[0]).rect(x + 1, y, 2, 2, GREEN[4]);
  }
  c.rect(24, 29, 14, 4, CREAM[3]).rect(26, 27, 10, 2, RED[2]).hline(24, 32, 14, CREAM[1]);
  // Control box on the table's edge.
  c.rect(33, 44, 14, 8, STEEL[1])
    .hline(33, 44, 14, STEEL[3])
    .rect(35, 47, 2, 2, RED[3])
    .rect(39, 47, 2, 2, GREEN[3])
    .rect(43, 46, 2, 4, CREAM[4]);
});

const globe = sprite(18, 32, (c) => {
  c.ellipse(3, 26, 12, 6, INK).ellipse(4, 26, 10, 4, WOOD[2]).rect(8, 18, 2, 10, INK);
  c.ellipse(0, 0, 18, 20, GOLD[2]).ellipse(1, 1, 16, 18, INK).ellipse(2, 2, 14, 16, BLUE[3]);
  c.rect(5, 4, 5, 4, GREEN[3])
    .rect(6, 8, 3, 2, GREEN[2])
    .rect(8, 10, 4, 5, GREEN[3])
    .rect(12, 5, 3, 4, GREEN[2]);
  c.rect(4, 4, 1, 4, BLUE[4]);
});

const crateStack = sprite(18, 44, (c) => {
  for (const y of [22, 2]) {
    box(c, y === 2 ? 1 : 0, y, y === 2 ? 16 : 18, 7, 15, PINE);
    c.hline(2, y + 12, 14, PINE[1])
      .rect(5, y + 14, 8, 4, CREAM[4])
      .hline(6, y + 15, 6, STEEL[1]);
  }
});

const whiteboard = sprite(28, 24, (c) => {
  c.round(0, 2, 28, 19, INK).rect(1, 3, 26, 16, STEEL[4]).rect(2, 4, 24, 14, '#f7fafa');
  // A graph, an axis, a curve.
  c.line(4, 14, 9, 7, BLUE[3])
    .line(9, 7, 13, 13, BLUE[3])
    .rect(3, 13, 3, 3, RED[3])
    .rect(8, 6, 3, 3, RED[3])
    .rect(12, 12, 3, 3, RED[3]);
  c.vline(17, 6, 10, INK).hline(17, 15, 8, INK).line(18, 14, 24, 7, GREEN[2]);
  c.hline(8, 20, 10, STEEL[2]).px(10, 19, RED[2]).px(13, 19, BLUE[2]);
});

const periodicTable = sprite(46, 24, (c) => {
  c.round(0, 1, 46, 22, INK).rect(1, 2, 44, 20, CREAM[4]);
  for (let col = 0; col < 18; col++) {
    for (let row = 0; row < 6; row++) {
      const gap =
        (row === 0 && col > 0 && col < 17) || ((row === 1 || row === 2) && col > 1 && col < 12);
      if (gap) continue;
      const ramp = col < 2 ? RED : col < 12 ? GOLD : col < 17 ? TEAL : PLUM;
      c.rect(5 + col * 2, 4 + row * 2, 2, 2, ramp[2]).px(5 + col * 2, 4 + row * 2, ramp[3]);
    }
  }
  c.rect(9, 18, 28, 2, PLUM[3]).dither(9, 18, 28, 2, PLUM[2]);
});

const diplomas = sprite(14, 28, (c) => {
  for (const [y, seal] of [
    [2, RED[2]],
    [15, GOLD[2]],
  ] as const) {
    c.rect(0, y, 14, 11, INK)
      .rect(1, y + 1, 12, 9, GOLD[1])
      .rect(2, y + 2, 10, 7, CREAM[4]);
    c.hline(4, y + 3, 6, STEEL[1])
      .hline(3, y + 5, 8, STEEL[3])
      .rect(8, y + 6, 2, 2, seal);
  }
});

const transitMap = sprite(92, 28, (c) => {
  c.round(0, 0, 92, 28, INK).rect(1, 1, 90, 26, STEEL[3]).rect(2, 2, 88, 24, '#fbf6e6');
  c.ellipse(38, 4, 18, 26, BLUE[4]).rect(2, 26, 88, 1, STEEL[3]).rect(1, 27, 90, 1, INK);
  const lines: [Colour, [number, number][]][] = [
    [
      RED[2],
      [
        [5, 6],
        [22, 6],
        [34, 18],
        [60, 18],
        [72, 6],
        [86, 6],
      ],
    ],
    [
      BLUE[2],
      [
        [5, 21],
        [20, 21],
        [34, 7],
        [62, 7],
        [74, 21],
        [86, 21],
      ],
    ],
    [
      GREEN[2],
      [
        [12, 3],
        [12, 14],
        [28, 14],
        [66, 14],
        [86, 14],
      ],
    ],
    [
      GOLD[2],
      [
        [50, 4],
        [64, 18],
        [64, 24],
        [82, 24],
      ],
    ],
  ];
  for (const [colour, points] of lines) {
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1] as [number, number];
      const [bx, by] = points[i] as [number, number];
      c.line(ax, ay, bx, by, colour).line(ax, ay + 1, bx, by + 1, colour);
    }
  }
  for (const [x, y] of [
    [12, 6],
    [28, 14],
    [34, 18],
    [62, 7],
    [64, 18],
    [78, 14],
    [72, 6],
    [20, 21],
  ] as const) {
    c.rect(x - 1, y - 1, 4, 4, INK).rect(x, y, 2, 2, '#ffffff');
  }
});

const rugOf = (w: number, h: number, ramp: Ramp, accent: Ramp) =>
  sprite(w, h, (c) => {
    for (let x = 2; x < w - 2; x += 2) c.px(x, 0, CREAM[2]).px(x, h - 1, CREAM[2]);
    c.rect(1, 1, w - 2, h - 2, ramp[1]).rect(3, 3, w - 6, h - 6, ramp[2]);
    c.frame(5, 5, w - 10, h - 10, accent[3]);
    for (let y = 10; y < h - 10; y += 8) {
      for (let x = 10 + ((y / 8) % 2) * 4; x < w - 12; x += 12) {
        c.rect(x + 1, y, 2, 4, accent[2])
          .rect(x, y + 1, 4, 2, accent[2])
          .rect(x + 1, y + 1, 2, 2, accent[4]);
      }
    }
  });

const rugRound = sprite(62, 46, (c) => {
  c.ellipse(0, 0, 62, 46, GOLD[1]).ellipse(2, 2, 58, 42, PLUM[1]).ellipse(7, 6, 48, 34, GOLD[2]);
  c.ellipse(9, 8, 44, 30, PLUM[2]).ellipse(20, 15, 22, 16, PLUM[3]).ellipse(27, 20, 8, 6, GOLD[3]);
});

const doormat = sprite(30, 13, (c) => {
  c.round(0, 0, 30, 13, WOOD[0]).rect(1, 1, 28, 11, WOOD[2]).dither(2, 2, 26, 9, WOOD[3]);
});

const curtains = (sky: readonly Colour[], lit: boolean) =>
  sprite(32, 28, (c) => {
    c.rect(4, 3, 24, 21, INK).rect(5, 4, 22, 19, CREAM[4]);
    c.rect(7, 6, 18, 15, sky[1] as Colour).rect(7, 6, 18, 5, sky[0] as Colour);
    c.dither(7, 11, 18, 2, sky[0] as Colour);
    // Hills and a bridge tower on the horizon.
    c.ellipse(7, 17, 11, 7, sky[2] as Colour)
      .rect(19, 11, 2, 9, sky[3] as Colour)
      .line(8, 18, 19, 11, sky[3] as Colour);
    c.line(21, 11, 25, 15, sky[3] as Colour)
      .hline(7, 18, 18, sky[3] as Colour)
      .rect(5, 21, 22, 2, CREAM[3]);
    if (lit) c.px(10, 8, '#ffffff').px(15, 7, '#ffffff').px(23, 8, GOLD[4]).px(12, 11, '#c8d4ff');
    c.vline(15, 6, 15, CREAM[4]).vline(16, 6, 15, CREAM[2]);
    for (const x of [0, 25]) {
      c.rect(x, 3, 7, 22, RED[1])
        .rect(x + 1, 3, 2, 21, RED[3])
        .rect(x + 4, 3, 2, 21, RED[2]);
    }
    c.hline(0, 2, 32, GOLD[1]).px(0, 1, GOLD[3]).px(31, 1, GOLD[3]);
  });

export const furniture: SpriteBook = {
  'computer-desk': still(computerDesk),
  'office-chair': still(officeChair),
  bookcase: still(bookcase),
  bed: still(bed),
  'plant-tall': still(plantTall),
  'plant-small': still(plantSmall),
  fridge: still(fridge),
  stove: loop('simmer', 3, stove),
  'kitchen-counter': still(kitchenCounter),
  'lab-bench': loop('bubble', 4, labBench),
  'dining-table': still(diningTable),
  stool: still(stool),
  fireplace: loop('burn', 8, fireplace),
  armchair: still(armchair),
  television: loop('play', 4, television),
  'coffee-table': still(coffeeTable),
  couch: still(couch),
  beanbag: still(beanbag),
  'floor-lamp': still(floorLamp),
  'cat-tree': still(catTree),
  'cat-bowls': still(catBowls),
  'train-table': still(trainTable),
  globe: still(globe),
  'crate-stack': still(crateStack),
  whiteboard: still(whiteboard),
  'periodic-table': still(periodicTable),
  diplomas: still(diplomas),
  'transit-map': still(transitMap),
  'rug-study': still(rugOf(62, 46, BLUE, GOLD)),
  'rug-living': still(rugOf(78, 62, RED, GOLD)),
  'rug-cats': still(rugOf(62, 46, PLUM, TEAL)),
  'rug-round': still(rugRound),
  doormat: still(doormat),
  window: {
    frames: [
      curtains([BLUE[3], BLUE[4], GREEN[2], RED[2]], false),
      curtains([PLUM[2], RED[4], PLUM[1], PLUM[0]], false),
      curtains(['#141a3c', '#263062', '#10142c', '#080b1c'], true),
    ],
    anims: {
      day: { from: 0, to: 0, speed: 1, loop: false },
      dusk: { from: 1, to: 1, speed: 1, loop: false },
      night: { from: 2, to: 2, speed: 1, loop: false },
    },
  },
};
