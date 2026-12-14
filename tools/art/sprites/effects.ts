import { Canvas, sprite } from '../canvas.ts';
import { CREAM, GOLD, INK, RED, TEAL } from '../palette.ts';
import { type SpriteBook, still } from '../sheet.ts';

const shape = (rows: readonly string[], key: Readonly<Record<string, string>>) =>
  new Canvas(rows[0]?.length ?? 0, rows.length).ascii(0, 0, rows, { o: INK, ...key });

const heart = shape(
  [
    '.oo...oo.',
    'orroorrro',
    'orwrrrrro',
    'orrrrrrro',
    '.orrrrro.',
    '..orrro..',
    '...oro...',
    '....o....',
  ],
  { r: RED[3], w: '#ffffff' },
);

const note = shape(
  ['...oooo', '...onno', '...oooo', '...oo..', '.oooo..', 'onnoo..', 'onno...', '.oo....'],
  { n: GOLD[3] },
);

const zed = shape(['ooooooo', 'ozzzzzo', 'oooozzo', '.oozzo.', 'oozzooo', 'ozzzzzo', 'ooooooo'], {
  z: CREAM[4],
});

/** Marks where a click landed. */
const target = [0, 1].map((i) =>
  sprite(16, 10, (c) => {
    c.ellipse(i, i, 16 - 2 * i, 10 - 2 * i, '#fff8e3d0');
    for (let y = 0; y < c.height; y++) {
      for (let x = 0; x < c.width; x++) {
        const dx = (x + 0.5 - 8) / (6 - i);
        const dy = (y + 0.5 - 5) / (3.4 - i);
        if (dx * dx + dy * dy <= 1) c.data.fill(0, (y * 16 + x) * 4, (y * 16 + x) * 4 + 4);
      }
    }
  }),
);

/** Bobs over a station the visitor has not opened yet. */
const marker = shape(
  ['.ooooooo.', 'oyyyyyyyo', 'oygggggyo', '.oggggoo.', '..ogggo..', '...ogo...', '....o....'],
  { y: GOLD[4], g: GOLD[3] },
);

const carriage = (color: string, light: string) =>
  sprite(7, 5, (c) => {
    c.round(0, 0, 7, 5, INK).rect(1, 1, 5, 2, color).hline(1, 1, 5, light);
  });

export const effects: SpriteBook = {
  heart: still(heart),
  note: still(note),
  zed: still(zed),
  target: { frames: target, anims: { pulse: { from: 0, to: 1, speed: 5, loop: true } } },
  marker: still(marker),
  'toy-train': {
    frames: [carriage(RED[2], RED[4]), carriage(GOLD[2], GOLD[4]), carriage(TEAL[2], TEAL[4])],
  },
};
