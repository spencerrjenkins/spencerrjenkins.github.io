/**
 * Adds photos to the cat page:
 *
 *   npm run photos -- ~/Desktop/IMG_1234.HEIC ~/Desktop/nap.jpg
 *
 * Each is turned upright, shrunk, saved as JPEG in `public/photos/cats`, and stripped of
 * metadata, since phone photos record where they were taken. The file name becomes the
 * caption, so rename `img-1234.jpg` to something like `asleep-on-the-keyboard.jpg`.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const FOLDER = fileURLToPath(new URL('../public/photos/cats/', import.meta.url));
const LONGEST_SIDE = 1600;

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error('Usage: npm run photos -- <photo> [more photos]');
  process.exit(1);
}

const scratch = mkdtempSync(join(tmpdir(), 'photos-'));
try {
  for (const [i, file] of files.entries()) {
    let source = file;
    if (/\.hei[cf]$/i.test(file)) {
      // sharp cannot read iPhone photos, but macOS can.
      source = join(scratch, `${i}.jpg`);
      execFileSync('sips', ['-s', 'format', 'jpeg', file, '--out', source], { stdio: 'ignore' });
    }
    const name = basename(file, extname(file))
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const target = join(FOLDER, `${name || `photo-${i + 1}`}.jpg`);
    if (existsSync(target)) throw new Error(`${target} already exists`);
    // sharp leaves all metadata behind unless told to keep it.
    await sharp(source)
      .autoOrient()
      .resize(LONGEST_SIDE, LONGEST_SIDE, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(target);
    console.log(`Added ${target}`);
  }
} finally {
  rmSync(scratch, { recursive: true });
}
