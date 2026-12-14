import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CODE, RESEARCH, TRANSIT } from '../../src/content/projects.ts';
import { STATIONS } from '../../src/content/stations.ts';
import { html } from '../../src/site/html.ts';
import { renderPages } from '../../src/site/pages.ts';
import { captionFor } from '../../src/site/photos.ts';

const root = new URL('../../public/', import.meta.url);

describe('html', () => {
  it('escapes text but not nested markup', () => {
    expect(html`<p title="${'"'}">${'<b>'}${html`<i>${'&'}</i>`}</p>`.value).toBe(
      '<p title="&quot;">&lt;b&gt;<i>&amp;</i></p>',
    );
  });

  it('renders lists and drops absent parts', () => {
    expect(html`${[1, 2]}${false}${undefined}`.value).toBe('12');
  });
});

describe('pages', () => {
  it('renders a section for every station', () => {
    const page = renderPages({ catPhotos: [] });
    for (const { id } of STATIONS) expect(page).toContain(`id="${id}"`);
    expect(page).not.toMatch(/undefined|\[object/);
  });

  it('swaps the portraits for photos once there are some', () => {
    const page = renderPages({ catPhotos: [{ file: 'nap.jpg', caption: 'Nap' }] });
    expect(page).toContain('/photos/cats/nap.jpg');
    expect(page).not.toContain('portrait-cat');
  });

  it('has every screenshot it refers to', () => {
    for (const { image } of [...CODE, ...TRANSIT, ...RESEARCH]) {
      if (image) expect(existsSync(new URL(`shots/${image.file}`, root)), image.file).toBe(true);
    }
  });
});

describe('photos', () => {
  it('makes captions from file names', () => {
    expect(captionFor('02-asleep-on-the-keyboard.jpg')).toBe('Asleep on the keyboard');
    expect(captionFor('window_seat.PNG')).toBe('Window seat');
  });

  it('carry no EXIF data, which can include a home address', () => {
    const folder = new URL('photos/cats/', root);
    for (const file of readdirSync(folder)) {
      const bytes = readFileSync(new URL(file, folder));
      expect(bytes.includes('Exif\0\0'), `${file}: run "npm run photos" on it`).toBe(false);
    }
  });
});
