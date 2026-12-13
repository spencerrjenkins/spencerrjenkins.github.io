/**
 * Draws every sprite and the house itself, then writes them to `src/assets`.
 *
 *   npm run art         rebuild the images
 *   npm run art:check   fail if the committed images are out of date
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { drawHouse } from './background.ts';
import { Canvas } from './canvas.ts';
import { drawNight } from './night.ts';
import { encodePng } from './png.ts';
import type { SpriteBook } from './sheet.ts';
import { cats } from './sprites/cats.ts';
import { effects } from './sprites/effects.ts';
import { furniture } from './sprites/furniture.ts';
import { instruments } from './sprites/instruments.ts';
import { outdoors } from './sprites/outdoors.ts';
import { spencer } from './sprites/spencer.ts';

const OUT = new URL('../../src/assets/', import.meta.url);
const ATLAS_WIDTH = 512;

const sprites: SpriteBook = {
  ...spencer,
  ...cats,
  ...furniture,
  ...instruments,
  ...outdoors,
  ...effects,
};

/** Packs sheets onto shelves, tallest first, with a pixel of padding around each. */
function pack(book: SpriteBook) {
  const entries = Object.entries(book).map(([name, sheet]) => {
    const [first] = sheet.frames;
    if (!first) throw new Error(`${name} has no frames`);
    return { name, sheet, w: first.width, h: first.height };
  });
  entries.sort((a, b) => b.h - a.h || a.name.localeCompare(b.name));

  const atlas: Record<string, object> = {};
  const draws: ((c: Canvas) => void)[] = [];
  let [x, y, shelf] = [1, 1, 0];
  for (const { name, sheet, w, h } of entries) {
    const width = w * sheet.frames.length;
    if (width + 2 > ATLAS_WIDTH) throw new Error(`${name} is wider than the atlas`);
    if (x + width + 1 > ATLAS_WIDTH) [x, y, shelf] = [1, y + shelf + 1, 0];
    const [left, top] = [x, y];
    draws.push((c) => {
      for (const [i, frame] of sheet.frames.entries()) c.blit(frame, left + i * w, top);
    });
    atlas[name] = {
      x: left,
      y: top,
      width,
      height: h,
      sliceX: sheet.frames.length,
      sliceY: 1,
      ...(sheet.anims && { anims: sheet.anims }),
    };
    x += width + 1;
    shelf = Math.max(shelf, h);
  }

  const image = new Canvas(ATLAS_WIDTH, y + shelf + 1);
  for (const draw of draws) draw(image);
  return { atlas, image };
}

/** Whether a PNG written by `encodePng` holds exactly these pixels. */
function matches(file: URL, canvas: Canvas): boolean {
  // Compare pixels, not bytes: deflate output differs between zlib builds.
  const decode = (png: Buffer) => {
    const start = png.indexOf('IDAT');
    return inflateSync(png.subarray(start + 4, start + 4 + png.readUInt32BE(start - 4)));
  };
  return decode(readFileSync(file)).equals(decode(encodePng(canvas)));
}

const { atlas, image } = pack(sprites);
const house = drawHouse(sprites);
const night = drawNight();
const json = `${JSON.stringify(atlas, null, 2)}\n`;
const files = {
  atlas: new URL('atlas.png', OUT),
  house: new URL('house.png', OUT),
  night: new URL('night.png', OUT),
  json: new URL('atlas.json', OUT),
};

if (process.argv.includes('--check')) {
  const fresh =
    matches(files.atlas, image) &&
    matches(files.house, house) &&
    matches(files.night, night) &&
    readFileSync(files.json, 'utf8') === json;
  if (!fresh) {
    console.error('The art in src/assets is out of date. Run `npm run art` and commit the result.');
    process.exit(1);
  }
  console.log('Art is up to date.');
} else {
  writeFileSync(files.atlas, encodePng(image));
  writeFileSync(files.house, encodePng(house));
  writeFileSync(files.night, encodePng(night));
  writeFileSync(files.json, json);
  console.log(
    `Drew ${Object.keys(atlas).length} sprites (${image.width}x${image.height}) and the house (${house.width}x${house.height}).`,
  );
}
