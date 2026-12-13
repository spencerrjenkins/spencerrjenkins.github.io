import { Canvas, type Colour } from '../canvas.ts';
import { BLUE, INK, RED, TEAL } from '../palette.ts';
import type { SpriteBook } from '../sheet.ts';

/** The player character: 16 x 25 pixels, four directions, plus sitting and petting. */

const KEY: Readonly<Record<string, Colour>> = {
  o: INK,
  k: '#3a2226',
  h: '#5d3630',
  H: '#8a5440',
  s: '#f3c199',
  S: '#d39474',
  r: '#e89a80',
  m: '#b4675c',
  e: '#2a1d33',
  j: TEAL[2],
  J: TEAL[1],
  L: TEAL[3],
  t: '#f4ead0',
  w: '#fffaf0',
  p: BLUE[1],
  P: BLUE[0],
  b: RED[2],
  B: '#fff3e0',
};

const FRONT_HEAD = [
  '.....oooooo.....',
  '...oohHHHHhoo...',
  '..ohHHHHHHHHho..',
  '.ohHHhHHHhHHhho.',
  '.ohHhhhHhhhhhho.',
  '.ohhhkhhkhhkhho.',
  '.ohksskssskskho.',
  '.okssssssssssko.',
  '.oSssessssessSo.',
  '..ossessssesso..',
  '..osrssssssrso..',
  '...oSssmmssSo...',
  '....ooSSSSoo....',
];
const FRONT_BODY = [
  '...ojjtwwtjjo...',
  '..ojLjttttjLjo..',
  '.ojLjjttttjjLjo.',
  '.ojjojttttjojjo.',
  '.osJojjttjjoJso.',
  '.ossoJjjjjJosso.',
  '..oooJJJJJJooo..',
];
const FRONT_LEGS = {
  stand: ['....oppppppo....', '....opPooPpo....', '....obboobbo....', '....oooooooo....'],
  step: ['....oppppppo....', '....opPoobbo....', '....obbooooo....', '....oooo........'],
  sit: ['...opppooppppo..', '...obbboobbbo...', '...ooooooooo....', '................'],
};

const BACK_HEAD = [
  '.....oooooo.....',
  '...oohHHHHhoo...',
  '..ohHHHHHHHHho..',
  '.ohHHhHHHhHHhho.',
  '.ohHhhhHhhhhhho.',
  '.ohhhhhhhhhhhho.',
  '.ohhhhhhhhhhhho.',
  '.ohhhkhhhhkhhko.',
  '.okhhhhhhhhhhko.',
  '..okhhkhhkhhko..',
  '..okkhhhhhhkko..',
  '...okkkhhkkko...',
  '....ooSSSSoo....',
];
const BACK_BODY = [
  '...ojjJJJJjjo...',
  '..ojLjJjjJjLjo..',
  '.ojLjjjJJjjjLjo.',
  '.ojjojjjjjjojjo.',
  '.osJojjjjjjoJso.',
  '.ossoJjjjjJosso.',
  '..oooJJJJJJooo..',
];

const SIDE_HEAD = [
  '.....oooooo.....',
  '...oohHHHHhoo...',
  '..ohHHHHHHHHho..',
  '..ohHHhHHHHHhho.',
  '.ohHhhhhHHhhhho.',
  '.ohhhhhhhhhhkho.',
  '.ohhhhhhkhkssko.',
  '.ohhhhkhsssssso.',
  '.okhhhksssseso..',
  '..okhhsSssseso..',
  '..okkhssssrsso..',
  '...ookSsssSso...',
  '.....ooSSSoo....',
];
const SIDE_BODY = [
  '....ojjjjtto....',
  '...ojLjjjjtto...',
  '...ojLjjjjtto...',
  '...ojjLjjjtto...',
  '...oJjjjjjjto...',
  '...oJJjssjjJo...',
  '....oJJJJJJo....',
];
const SIDE_LEGS = {
  stand: ['....oppppppo....', '....oPPpppPo....', '....obbbBbbo....', '....oooooooo....'],
  stepA: ['....oppppppo....', '...oPPpoopppo...', '..obbo...obbbo..', '..oooo...ooooo..'],
  stepB: ['....oppppppo....', '...opppooPPpo...', '..obbo...obbbo..', '..oooo...ooooo..'],
};

const mirror = (rows: readonly string[]) => rows.map((row) => [...row].reverse().join(''));

function pose(head: readonly string[], body: readonly string[], legs: readonly string[], bob = 0) {
  // The waistband sits under the jacket, so lifting the body never leaves a gap.
  return new Canvas(16, 25)
    .ascii(0, 20, ['....oppppppo....', ...legs], KEY)
    .ascii(0, 14 - bob, body, KEY)
    .ascii(0, 1 - bob, head, KEY);
}

/** Sitting with the back to us. The chair hides the legs. */
function sitUp(reach: number): Canvas {
  const c = pose(BACK_HEAD, BACK_BODY, ['....oppppppo....']);
  // Elbows move a pixel as the hands type or play.
  c.px(2, 17 + reach, KEY.L as string).px(13, 18 - reach, KEY.L as string);
  return c;
}

/** Crouched beside a cat, one hand out. */
function pet(reach: number): Canvas {
  const c = new Canvas(20, 25);
  c.ascii(
    0,
    21,
    ['...oopppppppo...', '..oPPPppppppo...', '..obbboobbbo....', '..ooooooooo.....'],
    KEY,
  );
  c.ascii(0, 16, SIDE_BODY.slice(0, 5), KEY);
  c.ascii(0, 4, SIDE_HEAD, KEY);
  c.ascii(
    9,
    17 + reach,
    ['oooooo....', 'ojjjjooo..', 'oJJJjsso..', '.oooosso..', '.....oo...'],
    KEY,
  );
  return c;
}

const walk = (from: number) => ({ from, to: from + 3, speed: 8, loop: true });

export const spencer: SpriteBook = {
  spencer: {
    frames: [
      pose(FRONT_HEAD, FRONT_BODY, FRONT_LEGS.step, 1),
      pose(FRONT_HEAD, FRONT_BODY, FRONT_LEGS.stand),
      pose(FRONT_HEAD, FRONT_BODY, mirror(FRONT_LEGS.step), 1),
      pose(FRONT_HEAD, FRONT_BODY, FRONT_LEGS.stand),
      pose(BACK_HEAD, BACK_BODY, FRONT_LEGS.step, 1),
      pose(BACK_HEAD, BACK_BODY, FRONT_LEGS.stand),
      pose(BACK_HEAD, BACK_BODY, mirror(FRONT_LEGS.step), 1),
      pose(BACK_HEAD, BACK_BODY, FRONT_LEGS.stand),
      pose(SIDE_HEAD, SIDE_BODY, SIDE_LEGS.stepA),
      pose(SIDE_HEAD, SIDE_BODY, SIDE_LEGS.stand, 1),
      pose(SIDE_HEAD, SIDE_BODY, SIDE_LEGS.stepB),
      pose(SIDE_HEAD, SIDE_BODY, SIDE_LEGS.stand, 1),
      pose(SIDE_HEAD, SIDE_BODY, SIDE_LEGS.stand),
      pose(FRONT_HEAD, FRONT_BODY, FRONT_LEGS.sit),
      sitUp(0),
      sitUp(1),
    ],
    anims: {
      'walk-down': walk(0),
      'walk-up': walk(4),
      'walk-side': walk(8),
      'idle-down': { from: 1, to: 1, speed: 1, loop: false },
      'idle-up': { from: 5, to: 5, speed: 1, loop: false },
      'idle-side': { from: 12, to: 12, speed: 1, loop: false },
      'sit-down': { from: 13, to: 13, speed: 1, loop: false },
      'sit-up': { from: 14, to: 15, speed: 5, loop: true },
    },
  },
  'spencer-pet': {
    frames: [pet(0), pet(1)],
    anims: { pet: { from: 0, to: 1, speed: 4, loop: true } },
  },
};
