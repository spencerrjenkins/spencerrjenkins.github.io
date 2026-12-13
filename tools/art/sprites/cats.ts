import { Canvas, type Colour } from '../canvas.ts';
import { INK } from '../palette.ts';
import type { SpriteBook, SpriteSheet } from '../sheet.ts';

/** Cats are 22 x 16, facing right, and share one set of drawings across coats. */

interface Coat {
  readonly fur: Colour;
  readonly stripe: Colour;
  readonly belly: Colour;
  readonly eye: Colour;
}

const WALK_TOP = [
  '..............o....o..',
  '.oo..........oao..oao.',
  'oaao.........oaaooaao.',
  'obao.........oaabbaao.',
  'oaao.........oaeaaeao.',
  '.obao.......ooaeaaeao.',
  '.oaaoooooooooaawnnwao.',
  '..oaabaabaabaaawwwwo..',
  '..oaabaabaabaaaaooo...',
  '..oaaabaabaaaawwo.....',
  '..oaaaaaaaaaaawwo.....',
  '..oaawwwwwwwaaawo.....',
];
const WALK_LEGS = [
  [
    '..oaaoaooooaaoaao.....',
    '..oao.oao.oao.oao.....',
    '..owo.owo.owo.owo.....',
    '..ooo.ooo.ooo.ooo.....',
  ],
  [
    '..oaaoaooooaaoaao.....',
    '.oao...oaoao...oao....',
    '.owo...owowo...owo....',
    '.ooo...ooooo...ooo....',
  ],
];

const SIT = [
  '...........o....o.....',
  '..........oao..oao....',
  '..........oaaooaao....',
  '..........oaabbaao....',
  '..........oaeaaeao....',
  '.........ooaeaaeao....',
  '........oaaawnnwao....',
  '.......oaabawwwwo.....',
  '......oaabaaaooo......',
  '......oabaaawwo.......',
  '.oo...oaabaawwo.......',
  'oaao..oabaaawwo.......',
  'obao..oaaaaaawo.......',
  'oaaooooaaaaoawo.......',
  '.oabaabaawwowwo.......',
  '..ooooooooooooo.......',
];

const SLEEP = [
  '......................',
  '......................',
  '......................',
  '......................',
  '......................',
  '......................',
  '......................',
  '.......oooooo.........',
  '.....ooaabaabooo.o....',
  '....oaabaabaabaoaoo...',
  '...oaabaabaabaoaaaao..',
  '...oabaabaabaaoabaaoo.',
  '...oaaaaaabaaooaaaaaao',
  '...obaaaaaaaoaaeeaaeeo',
  '....obaabaaboaaawnnwo.',
  '.....ooooooooooooooo..',
];
const SLEEP_IN = [
  ...SLEEP.slice(0, 6),
  '........oooo..........',
  '......ooabaaoo........',
  '.....oaaabaabaoo.o....',
  ...SLEEP.slice(9),
];

function draw(rows: readonly string[], coat: Coat): Canvas {
  return new Canvas(22, 16).ascii(0, 0, rows, {
    o: INK,
    a: coat.fur,
    b: coat.stripe,
    w: coat.belly,
    e: coat.eye,
    n: '#e8827c',
  });
}

/** The same drawing with the tail tip moved, for an idle flick. */
function flick(rows: readonly string[]): readonly string[] {
  const next = [...rows];
  next[9] = `.oo${next[9]?.slice(3)}`;
  next[10] = `oaao${next[10]?.slice(4)}`;
  next[11] = `obao${next[11]?.slice(4)}`;
  return next;
}

/** The same drawing with both eyes shut. */
const blink = (rows: readonly string[]) =>
  rows.map((row, i) => (i === 4 ? row.replaceAll('e', 'a') : row));

function cat(coat: Coat): SpriteSheet {
  const frames = [
    draw([...WALK_TOP, ...(WALK_LEGS[0] as string[])], coat),
    draw([...WALK_TOP, ...(WALK_LEGS[1] as string[])], coat),
    draw(SIT, coat),
    draw(flick(SIT), coat),
    draw(blink(SIT), coat),
    draw(SLEEP, coat),
    draw(SLEEP_IN, coat),
  ];
  return {
    frames,
    anims: {
      walk: { from: 0, to: 1, speed: 7, loop: true },
      sit: { from: 2, to: 4, speed: 1.2, loop: true },
      happy: { from: 4, to: 4, speed: 1, loop: false },
      sleep: { from: 5, to: 6, speed: 1, loop: true },
    },
  };
}

export const cats: SpriteBook = {
  'cat-orange': cat({ fur: '#eb9a45', stripe: '#c66a30', belly: '#fff0d2', eye: '#2c2036' }),
  'cat-grey': cat({ fur: '#8088a0', stripe: '#596079', belly: '#eef0ee', eye: '#d8e86a' }),
};
