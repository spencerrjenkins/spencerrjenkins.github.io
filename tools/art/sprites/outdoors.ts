import { type Colour, random, sprite } from '../canvas.ts';
import { BLUE, CREAM, GOLD, GREEN, INK, PINE, RED, STEEL, WOOD } from '../palette.ts';
import { type SpriteBook, still } from '../sheet.ts';
import { box } from './furniture.ts';

const mailbox = sprite(18, 28, (c) => {
  c.rect(8, 12, 4, 16, INK).rect(9, 12, 2, 15, WOOD[2]);
  c.round(0, 2, 18, 13, INK)
    .rect(1, 4, 16, 10, BLUE[2])
    .rect(2, 3, 14, 2, BLUE[3])
    .hline(3, 3, 12, BLUE[4]);
  c.rect(2, 7, 5, 6, BLUE[1]).px(4, 9, GOLD[3]).rect(14, 0, 2, 7, RED[2]).rect(12, 0, 3, 3, RED[3]);
  c.rect(9, 8, 6, 4, CREAM[4]).px(11, 9, STEEL[2]).px(12, 9, STEEL[2]);
});

const leafy = (w: number, h: number, seed: number, flowers?: readonly Colour[]) =>
  sprite(w, h, (c) => {
    const rand = random(seed);
    c.ellipse(1, 1, w - 2, h - 2, GREEN[1]);
    for (let i = 0; i < (w * h) / 10; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * 0.42;
      const [x, y] = [w / 2 + Math.cos(a) * r * w, h / 2 + Math.sin(a) * r * h];
      c.ellipse(
        Math.round(x - 2),
        Math.round(y - 2),
        5,
        4,
        GREEN[y < h * 0.42 ? 3 : y < h * 0.7 ? 2 : 1],
      );
      if (y < h * 0.5) c.px(x - 1, y - 2, GREEN[4]);
      const flower = flowers?.[i % flowers.length];
      if (flower && i % 4 === 0) c.rect(Math.round(x), Math.round(y), 2, 2, flower);
    }
    c.outline(INK);
  });

const tree = sprite(48, 64, (c) => {
  c.rect(20, 40, 9, 22, INK).rect(21, 40, 7, 21, WOOD[1]).rect(21, 40, 3, 21, WOOD[2]);
  c.rect(18, 59, 13, 4, INK).rect(19, 59, 11, 3, WOOD[1]);
  c.blit(leafy(48, 48, 31), 0, 0);
});

const gardenBench = sprite(34, 22, (c) => {
  for (const x of [3, 28]) c.rect(x, 8, 3, 14, INK);
  for (const y of [1, 6])
    c.round(0, y, 34, 5, INK)
      .rect(1, y + 1, 32, 3, PINE[2])
      .hline(1, y + 1, 32, PINE[3]);
  box(c, 0, 11, 34, 5, 4, PINE);
});

const streetlamp = sprite(14, 56, (c) => {
  c.rect(5, 12, 4, 42, INK).rect(6, 12, 1, 41, STEEL[2]).round(3, 51, 8, 5, INK);
  c.round(2, 2, 10, 12, INK)
    .rect(3, 4, 8, 8, GOLD[4])
    .rect(3, 3, 8, 1, STEEL[1])
    .rect(5, 0, 4, 3, INK);
});

/** An original streetcar that trundles past the house. */
const streetcar = sprite(112, 44, (c) => {
  c.hline(50, 0, 14, INK).line(56, 8, 62, 1, INK).line(57, 8, 63, 1, STEEL[2]);
  c.round(6, 6, 100, 7, INK).rect(8, 7, 96, 4, CREAM[2]).hline(8, 7, 96, CREAM[4]);
  c.round(0, 11, 112, 28, INK).rect(1, 12, 110, 13, CREAM[3]).rect(1, 25, 110, 12, GREEN[1]);
  c.hline(1, 25, 110, GOLD[3]).hline(1, 26, 110, GREEN[3]).hline(1, 36, 110, GREEN[0]);
  for (let x = 18; x < 92; x += 13) {
    c.rect(x, 14, 10, 9, INK)
      .rect(x + 1, 15, 8, 7, BLUE[4])
      .line(x + 2, 20, x + 6, 15, '#ffffff');
  }
  for (const x of [4, 97]) {
    c.rect(x, 14, 11, 23, INK)
      .rect(x + 1, 15, 4, 20, GREEN[2])
      .rect(x + 6, 15, 4, 20, GREEN[2]);
    c.rect(x + 1, 16, 4, 9, BLUE[4]).rect(x + 6, 16, 4, 9, BLUE[4]);
  }
  c.rect(109, 28, 2, 4, GOLD[4]).rect(1, 28, 2, 4, RED[3]);
  for (const x of [14, 26, 78, 90]) c.ellipse(x, 35, 9, 9, INK).ellipse(x + 2, 37, 5, 5, STEEL[2]);
});

export const outdoors: SpriteBook = {
  mailbox: still(mailbox),
  bush: still(leafy(34, 20, 9, [RED[4], '#ffffff', GOLD[3]])),
  tree: still(tree),
  'garden-bench': still(gardenBench),
  streetlamp: still(streetlamp),
  streetcar: still(streetcar),
};
