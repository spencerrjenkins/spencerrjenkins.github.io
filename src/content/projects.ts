import type { Project } from './types.ts';

const repo = (name: string) => ({
  label: 'Source',
  href: `https://github.com/spencerrjenkins/${name}`,
});
const pages = (name: string, label: string) => ({
  label,
  href: `https://spencerrjenkins.github.io/${name}/`,
});

/** Shown on the computer in the study. */
export const CODE: readonly Project[] = [
  {
    name: 'Adjusted Henley Index',
    tagline: 'A passport ranking that argues with itself',
    body: 'The Henley Passport Index counts every destination as one point. I rebuilt it so destinations are weighted by what is behind the door, then stress-tested the result. The rankings barely move, whichever reasonable weights you pick, which says more about composite indices than about passports.',
    tags: ['Python', 'pandas', 'Sensitivity analysis'],
    when: '2026',
    links: [pages('adjusted-henley-index', 'Read the data story'), repo('adjusted-henley-index')],
    image: { file: 'henley.jpg', alt: 'Opening page of the Adjusted Henley Index data story' },
  },
  {
    name: 'LazyRoom',
    tagline: 'A tiny 3D hangout for housemates on the same Wi-Fi',
    body: 'Walk around, sit on the couch, chat, race through mazes and rearrange the furniture together. One Mac hosts and the rest join. Everything is native Swift and Metal, with no third-party code. It’s also what’s on the TV in the living room.',
    tags: ['Swift', 'Metal', 'Networking'],
    when: '2026',
    links: [repo('lazyroom')],
  },
  {
    name: 'html2md',
    tagline: 'HTML in, clean Markdown out',
    body: 'A dependency-free C library and command-line tool. It parses broken real-world HTML the way browsers do, strips the clutter, and only escapes what needs escaping. A 1 MB manual converts in about 20 milliseconds.',
    tags: ['C', 'Parsing', 'CLI'],
    when: '2026',
    links: [repo('html2markdown')],
  },
  {
    name: 'eventsync',
    tagline: 'Puts a website’s events on your Google Calendar',
    body: 'A Mac app and command-line tool that quietly checks an events site, remembers what it has already added, and keeps a separate calendar up to date. It ships with support for UC Berkeley’s listings, and other sites can be added as plugins.',
    tags: ['Python', 'macOS', 'Google Calendar'],
    when: '2026',
    links: [repo('eventsync')],
  },
];

/** Shown at the model railway. */
export const TRANSIT: readonly Project[] = [
  {
    name: 'remetro',
    tagline: 'What if you could redraw the metro?',
    body: 'A method for designing rapid-transit networks from public data, then working out what they would cost and who would ride them. It covers Washington, the Bay Area and San Diego. In Washington, a network designed from scratch gave riders 6.8% more benefit than Metrorail at the same replacement cost.',
    tags: ['Python', 'Optimization', 'GTFS', 'MapLibre'],
    when: '2025 – 2026',
    links: [pages('remetro', 'Explore the map'), repo('remetro')],
    image: { file: 'remetro.jpg', alt: 'The remetro interactive network map' },
  },
  {
    name: 'Baja California transit atlas',
    tagline: 'Mapping buses that have no official map',
    body: 'An evidence atlas of public transport across Baja California, with a study of how well Tijuana’s hail-anywhere network serves its 2.1 million people. It tests which expansions would be worth their 30-year cost, and says plainly where the data runs out.',
    tags: ['GIS', 'Accessibility', 'Monte Carlo'],
    when: '2026',
    links: [
      pages('baja-california-transit-map', 'Open the atlas'),
      repo('baja-california-transit-map'),
    ],
    image: { file: 'baja.jpg', alt: 'The Baja California transit atlas' },
  },
  {
    name: 'California wildfire damage',
    tagline: 'Which buildings burned, and what they had in common',
    body: 'An interactive map of CAL FIRE’s damage inspections. Pick a fire and a building attribute, and the charts follow whatever the map is showing. A team project with Vincent La and Sambit Sahoo.',
    tags: ['Leaflet', 'Data visualization'],
    when: '2025',
    links: [
      { label: 'Open the map', href: 'https://ssahoo002.github.io/la_wildfire/final/' },
      { label: 'Source', href: 'https://github.com/ssahoo002/la_wildfire' },
    ],
    image: { file: 'wildfire.jpg', alt: 'The California wildfire damage map' },
  },
];

/** Shown at the lab bench. */
export const RESEARCH: readonly Project[] = [
  {
    name: 'Compressing repetitive proteins',
    tagline: 'A good idea, tested until it mostly didn’t work',
    body: 'If a protein is built from repeating units, store one and describe the rest. I wrote three versions of that idea in C and tested them on 371 structures. Repeats inside one chain gave almost nothing, but repeated chains gave a lot: a 1.2 GB file shrank to 11 MB, against 122 MB for xz.',
    tags: ['C17', 'Bioinformatics', 'Compression'],
    when: '2026',
    links: [repo('repeat-protein-compression')],
  },
  {
    name: 'NAVIG experiments',
    tagline: 'Where on Earth was this photo taken?',
    body: 'A research fork of NAVIG, a six-stage vision-language pipeline that guesses locations from images. I tested whether a stronger model in the last stage helps without re-running the rest, removed components one at a time, and built the benchmarks to compare the results.',
    tags: ['PyTorch', 'Vision-language models', 'Evaluation'],
    when: '2026',
    links: [
      repo('Navig'),
      {
        label: 'Original project',
        href: 'https://github.com/SparrowZheyuan18/Awesome-Geolocalization',
      },
    ],
  },
  {
    name: 'Narrator bias',
    tagline: 'Does “I did it” get judged differently from “they did it”?',
    body: 'A controlled study of how the narrator’s point of view shifts the value judgments a language model makes about the same events, later extended to other languages.',
    tags: ['NLP', 'Experiment design', 'Annotation'],
    when: '2025 – 2026',
    links: [],
  },
  {
    name: 'Random heteropolymers',
    tagline: 'Teaching protein tricks to plastics, at UC Berkeley',
    body: 'I trained unsupervised models on protein sequences so what they learned could carry over to synthetic polymers. I also built RHPapp, which designs random polymers to match a protein’s surface and suggests how to make them.',
    tags: ['PyTorch', 'Flask', 'Materials science'],
    when: '2021 – 2022',
    links: [],
  },
  {
    name: 'Simulating fuel mixtures',
    tagline: 'A summer of molecular dynamics in Kaiserslautern',
    body: 'C++ simulation software and a Python analysis layer for studying how fuel mixtures separate, funded by a DAAD RISE Germany scholarship.',
    tags: ['C++', 'Molecular dynamics'],
    when: '2022',
    links: [],
  },
];
