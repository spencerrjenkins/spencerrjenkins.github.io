import { defineConfig, type Plugin } from 'vite';
import { PERSON } from './src/content/person.ts';
import { renderPages, renderPlainNav } from './src/site/pages.ts';
import { listPhotos } from './src/site/photos.ts';

/** Writes every page into index.html, so the content works without JavaScript. */
function prerenderPages(): Plugin {
  const cats = new URL('./public/photos/cats/', import.meta.url);
  return {
    name: 'prerender-pages',
    transformIndexHtml: {
      order: 'pre',
      handler: (page) =>
        page
          .replace('<!--pages-->', () => renderPages({ catPhotos: listPhotos(cats) }))
          .replace('<!--nav-->', renderPlainNav)
          .replaceAll('%NAME%', PERSON.name)
          .replaceAll('%HEADLINE%', PERSON.headline)
          .replaceAll('%URL%', PERSON.url),
    },
  };
}

export default defineConfig({
  plugins: [prerenderPages()],
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
  },
});
