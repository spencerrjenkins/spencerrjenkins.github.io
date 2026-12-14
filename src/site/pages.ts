import atlas from '../assets/atlas.json' with { type: 'json' };
import { TRACKS } from '../content/music.ts';
import { CONTACT, EDUCATION, EXPERIENCE, LANGUAGES, PERSON, TOOLBOX } from '../content/person.ts';
import { CODE, RESEARCH, TRANSIT } from '../content/projects.ts';
import { STATIONS, type StationId } from '../content/stations.ts';
import type { Link, Project, Role, Track } from '../content/types.ts';
import { type Html, html } from './html.ts';
import type { Photo } from './photos.ts';

/**
 * The site's pages as static HTML, rendered into `index.html` at build time. The game
 * shows one at a time; without the game they read top to bottom as an ordinary page.
 */

export interface SiteData {
  readonly catPhotos: readonly Photo[];
}

const external = (href: string) =>
  href.startsWith('http') && html` target="_blank" rel="noopener noreferrer"`;

const link = ({ href, label }: Link) => html`<a href="${href}"${external(href)}>${label}</a>`;

function projectCard(project: Project): Html {
  const { name, tagline, body, tags, links, when, image } = project;
  return html`<article class="project">
    ${
      image &&
      html`<img src="/shots/${image.file}" alt="${image.alt}" width="1200" height="750" loading="lazy" decoding="async">`
    }
    <div class="project-text">
      <h3>${name}</h3>
      <p class="tagline">${tagline}</p>
      <p>${body}</p>
      <ul class="tags" aria-label="Made with">${tags.map((tag) => html`<li>${tag}</li>`)}</ul>
      <p class="links">${links.map(link)}${when && html`<span class="when">${when}</span>`}</p>
    </div>
  </article>`;
}

const projects = (list: readonly Project[]) =>
  html`<div class="projects">${list.map(projectCard)}</div>`;

const timeline = (roles: readonly Role[]) => html`<ol class="timeline">
  ${roles.map(
    ({ title, place, when, body }) => html`<li>
      <p class="when">${when}</p>
      <div><h4>${title}</h4><p class="place">${place}</p>${body && html`<p>${body}</p>`}</div>
    </li>`,
  )}
</ol>`;

const about = () => html`
  ${PERSON.bio.map((paragraph) => html`<p class="lead">${paragraph}</p>`)}
  <h3>Work</h3>
  ${timeline(EXPERIENCE)}
  <h3>Study</h3>
  ${timeline(EDUCATION)}
  <h3>Languages</h3>
  <dl class="pairs">${LANGUAGES.map(([name, level]) => html`<div><dt>${name}</dt><dd>${level}</dd></div>`)}</dl>
  <h3>Toolbox</h3>
  <ul class="tags">${TOOLBOX.map((tool) => html`<li>${tool}</li>`)}</ul>`;

const code = () => html`
  <p class="lead">Things I’ve built that you can run, read or take apart.</p>
  ${projects(CODE)}`;

const transit = () => html`
  <p class="lead">I spend a lot of time thinking about trains, and about the places that don’t have enough of them.</p>
  ${projects(TRANSIT)}`;

const lab = () => html`
  <p class="lead">Experiments from chemistry, biology and language models. Some of them worked.</p>
  ${projects(RESEARCH)}`;

function trackItem({ title, note, file, href }: Track): Html {
  return html`<li>
    <h4>${href ? link({ href, label: title }) : title}</h4>
    ${note && html`<p>${note}</p>`}
    ${file && html`<audio controls preload="none" src="/music/${file}"></audio>`}
  </li>`;
}

const music = () => html`
  ${TRACKS.length > 0 && html`<h3>Recordings</h3><ul class="tracks">${TRACKS.map(trackItem)}</ul>`}
  <div class="needs-js">
    <h3>Have a go</h3>
    <p>Click the keys, or play them from your keyboard: <kbd>A</kbd> to <kbd>K</kbd> are the white notes.</p>
    <div id="piano" class="piano" role="group" aria-label="Piano"></div>
    <h3>House radio</h3>
    <p>Two short loops, played live by your browser. There are no audio files.</p>
    <div id="radio" class="radio"></div>
  </div>
  <h3>From the record shop</h3>
  <p>In 2023 I worked at Rasputin Music in Berkeley, cataloging its stock. The crates by the piano are a small tribute.</p>`;

const POSES = { walk: 0, sit: 2, sleep: 5 } as const;

/** A cat cut straight out of the game's sprite atlas. */
function portrait(
  coat: 'cat-orange' | 'cat-grey',
  pose: keyof typeof POSES,
  caption: string,
): Html {
  const { x, y, width, sliceX } = atlas[coat];
  const left = x + (width / sliceX) * POSES[pose];
  return html`<figure class="portrait">
    <span class="portrait-cat" role="img" aria-label="${caption}" style="--x: ${left}; --y: ${y}"></span>
    <figcaption>${caption}</figcaption>
  </figure>`;
}

const cats = ({ catPhotos }: SiteData) =>
  catPhotos.length > 0
    ? html`<p class="lead">The real residents.</p>
      <div class="photos">
        ${catPhotos.map(
          ({ file, caption }) => html`<figure>
            <a href="/photos/cats/${file}"><img src="/photos/cats/${file}" alt="${caption}" loading="lazy" decoding="async"></a>
            <figcaption>${caption}</figcaption>
          </figure>`,
        )}
      </div>`
    : html`<p class="lead">The two cats who run this house. They’ve agreed to sit for portraits.</p>
      <div class="portraits">
        ${portrait('cat-orange', 'sit', 'Waiting for dinner')}
        ${portrait('cat-grey', 'sleep', 'Mid-morning nap')}
        ${portrait('cat-orange', 'walk', 'Off to knock something over')}
        ${portrait('cat-grey', 'sit', 'Not impressed')}
        ${portrait('cat-orange', 'sleep', 'Mid-afternoon nap')}
        ${portrait('cat-grey', 'walk', 'Heard the fridge')}
      </div>`;

const contact = () => html`
  <p class="lead">Found a bug, have a question, or want to argue about metro maps? Write to me.</p>
  <ul class="contact">
    ${CONTACT.map(
      ({ label, href, detail }) => html`<li>
        <a href="${href}"${external(href)}><span>${label}</span><strong>${detail}</strong></a>
      </li>`,
    )}
  </ul>`;

const PAGES: Readonly<Record<StationId, (data: SiteData) => Html>> = {
  about,
  code,
  transit,
  lab,
  music,
  cats,
  contact,
};

export function renderPages(data: SiteData): string {
  return STATIONS.map(
    ({ id, title }) =>
      html`<section class="page page-${id}" id="${id}" aria-labelledby="${id}-title">
        <h2 id="${id}-title" tabindex="-1">${title}</h2>
        ${PAGES[id](data)}
      </section>`.value,
  ).join('\n');
}

export const renderPlainNav = (): string =>
  html`<ul>${STATIONS.map(({ id, title }) => html`<li><a href="#${id}">${title}</a></li>`)}</ul>`
    .value;
