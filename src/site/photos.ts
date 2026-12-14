import { existsSync, readdirSync } from 'node:fs';

export interface Photo {
  readonly file: string;
  readonly caption: string;
}

const PHOTO = /\.(jpe?g|png|webp|avif)$/i;

/** `02-asleep-on-the-keyboard.jpg` becomes "Asleep on the keyboard". */
export function captionFor(file: string): string {
  const words = file
    .replace(PHOTO, '')
    .replace(/^\d+[-_ ]+/, '')
    .replace(/[-_]+/g, ' ')
    .trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Every image in a folder, in file name order. */
export function listPhotos(folder: URL): readonly Photo[] {
  if (!existsSync(folder)) return [];
  return readdirSync(folder)
    .filter((file) => PHOTO.test(file))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .map((file) => ({ file, caption: captionFor(file) }));
}
