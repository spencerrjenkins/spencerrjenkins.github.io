import { sprite } from '../canvas.ts';
import {
  BLUE,
  CREAM,
  DARKWOOD,
  GOLD,
  INK,
  PINE,
  PLUM,
  RED,
  STEEL,
  TEAL,
  WOOD,
} from '../palette.ts';
import { loop, type SpriteBook, still } from '../sheet.ts';
import { box } from './furniture.ts';

const piano = sprite(48, 46, (c) => {
  box(c, 0, 4, 48, 7, 35, DARKWOOD);
  c.rect(3, 13, 42, 11, DARKWOOD[1]).frame(3, 13, 42, 11, DARKWOOD[3]);
  // Sheet music.
  for (const x of [16, 25]) {
    c.rect(x, 12, 8, 10, CREAM[4]);
    for (const y of [14, 17, 20]) c.hline(x + 1, y, 6, STEEL[2]).px(x + 2 + (y % 4), y - 1, INK);
  }
  // Keybed.
  c.round(0, 24, 48, 11, INK).rect(1, 25, 46, 2, DARKWOOD[4]).rect(2, 27, 44, 6, '#fffdf4');
  for (let x = 5; x < 46; x += 3) c.vline(x, 27, 6, STEEL[3]);
  for (let x = 4, i = 0; x < 44; x += 3, i++) if (![2, 6].includes(i % 7)) c.rect(x, 27, 2, 3, INK);
  c.rect(2, 36, 44, 8, DARKWOOD[1]).rect(21, 43, 2, 2, GOLD[2]).rect(25, 43, 2, 2, GOLD[2]);
  // A metronome and a lamp on top.
  c.line(5, 7, 7, 0, WOOD[2])
    .line(10, 7, 8, 0, WOOD[2])
    .rect(6, 3, 4, 4, WOOD[3])
    .line(8, 6, 10, 1, GOLD[4]);
  c.rect(37, 2, 8, 3, GOLD[2]).hline(37, 2, 8, GOLD[4]).vline(41, 5, 3, INK);
});

const bench = sprite(22, 14, (c) => {
  c.rect(2, 8, 3, 6, INK).rect(17, 8, 3, 6, INK);
  box(c, 0, 0, 22, 6, 4, DARKWOOD);
  c.rect(1, 1, 20, 5, PLUM[2]).hline(1, 1, 20, PLUM[3]);
});

const recordPlayer = [0, 1, 2, 3].map((frame) =>
  sprite(34, 36, (c) => {
    box(c, 0, 10, 34, 10, 16, PINE);
    c.rect(2, 22, 30, 11, DARKWOOD[0]);
    for (const [i, ramp] of [RED, TEAL, GOLD, BLUE, PLUM, CREAM, RED, GOLD, TEAL].entries()) {
      c.rect(3 + i * 3, 23, 2, 10, ramp[2]).px(3 + i * 3, 25, ramp[4]);
    }
    c.round(3, 5, 24, 12, INK).rect(4, 6, 22, 10, STEEL[1]);
    c.ellipse(5, 6, 16, 10, INK).ellipse(6, 7, 14, 8, '#3a3248').ellipse(10, 9, 6, 4, RED[3]);
    const [x, y] = [
      [8, 9],
      [16, 8],
      [17, 12],
      [9, 13],
    ][frame] as [number, number];
    c.hline(x, y, 2, '#857c9c').px(13, 11, CREAM[4]);
    c.line(24, 7, 19, 12, STEEL[4]).rect(23, 6, 2, 2, STEEL[4]);
  }),
);

const guitar = sprite(18, 38, (c) => {
  c.line(3, 36, 8, 24, INK).line(14, 36, 9, 24, INK);
  c.rect(7, 0, 4, 5, DARKWOOD[2]).rect(8, 4, 2, 15, DARKWOOD[3]);
  c.ellipse(4, 15, 10, 9, GOLD[2]).ellipse(2, 21, 14, 13, GOLD[2]);
  c.ellipse(5, 16, 7, 5, GOLD[3]).ellipse(4, 22, 9, 8, GOLD[3]);
  c.ellipse(7, 20, 4, 4, INK).hline(6, 29, 6, DARKWOOD[1]).vline(9, 4, 25, CREAM[3]);
  c.outline(INK);
});

const crate = sprite(16, 20, (c) => {
  for (const [i, ramp] of [TEAL, RED, CREAM, BLUE, GOLD, PLUM].entries()) {
    c.rect(2 + i * 2, 1 + (i % 2), 2, 8, ramp[2]).px(2 + i * 2, 1 + (i % 2), ramp[4]);
  }
  c.round(0, 6, 16, 14, INK).rect(1, 7, 14, 12, PINE[2]).hline(1, 7, 14, PINE[4]);
  c.hline(1, 11, 14, PINE[0]).hline(1, 15, 14, PINE[0]).rect(5, 8, 6, 2, PINE[0]);
});

const speaker = sprite(14, 32, (c) => {
  box(c, 0, 0, 14, 5, 27, STEEL);
  c.rect(1, 5, 12, 25, '#2b2640').ellipse(4, 7, 6, 6, STEEL[2]).ellipse(5, 8, 4, 4, INK);
  c.ellipse(2, 16, 10, 11, STEEL[2]).ellipse(3, 17, 8, 9, INK).ellipse(5, 19, 4, 5, STEEL[1]);
});

const posterWaves = sprite(14, 22, (c) => {
  c.rect(0, 1, 14, 20, INK).rect(1, 2, 12, 18, TEAL[0]).ellipse(3, 4, 8, 8, GOLD[3]);
  for (let y = 10; y < 19; y += 2)
    for (let x = 1; x < 13; x++) c.px(x, y + (x % 4 < 2 ? 0 : 1), TEAL[3]);
});

const posterMoon = sprite(14, 22, (c) => {
  c.rect(0, 1, 14, 20, INK)
    .rect(1, 2, 12, 18, RED[2])
    .ellipse(3, 4, 8, 8, CREAM[4])
    .ellipse(5, 3, 7, 7, RED[2]);
  c.hline(3, 15, 8, CREAM[4]).hline(4, 17, 6, RED[4]);
});

export const instruments: SpriteBook = {
  piano: still(piano),
  'piano-bench': still(bench),
  'record-player': loop('spin', 6, recordPlayer),
  guitar: still(guitar),
  'record-crate': still(crate),
  speaker: still(speaker),
  'poster-waves': still(posterWaves),
  'poster-moon': still(posterMoon),
};
