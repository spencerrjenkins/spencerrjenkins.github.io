import type { StationId } from '../content/stations.ts';
import { houseTile, type Tile } from './plan.ts';

export type Facing = 'up' | 'down' | 'left' | 'right';
export type Pose = 'stand' | 'sit-up' | 'sit-down';

/** Where the character goes, and what they do there, when a station is chosen. */
export interface StationSpot {
  /** Sprites in the room that count as this station when clicked. */
  readonly sprites: readonly string[];
  readonly stand: Tile;
  readonly facing: Facing;
  readonly pose: Pose;
  /** Where the feet go once seated, in house tiles. Defaults to the standing tile. */
  readonly seat?: readonly [col: number, row: number];
  /** Where the marker floats, in house tiles. */
  readonly marker: readonly [col: number, row: number];
}

/** The cats are missing here: they move, so the game works out where to stand. */
export const STATION_SPOTS: Readonly<Record<Exclude<StationId, 'cats'>, StationSpot>> = {
  code: {
    sprites: ['computer-desk', 'office-chair'],
    stand: houseTile(4, 6),
    facing: 'up',
    pose: 'sit-up',
    seat: [4.5, 5.5],
    marker: [4.5, 1.9],
  },
  music: {
    sprites: ['piano', 'piano-bench'],
    stand: houseTile(15, 6),
    facing: 'up',
    pose: 'sit-up',
    seat: [15.5, 6.05],
    marker: [15.5, 1.8],
  },
  lab: {
    sprites: ['lab-bench', 'periodic-table'],
    stand: houseTile(27, 4),
    facing: 'up',
    pose: 'stand',
    marker: [28, 0.9],
  },
  about: {
    sprites: ['armchair', 'diplomas'],
    stand: houseTile(5, 15),
    facing: 'down',
    pose: 'sit-down',
    seat: [5, 15.1],
    marker: [5, 12.8],
  },
  transit: {
    sprites: ['train-table', 'transit-map'],
    stand: houseTile(25, 18),
    facing: 'up',
    pose: 'stand',
    marker: [25.5, 14],
  },
  contact: {
    sprites: ['mailbox'],
    stand: houseTile(18, 24),
    facing: 'right',
    pose: 'stand',
    marker: [19.5, 22.8],
  },
};

export const START = houseTile(13, 19);
export const SLEEPING_CAT = houseTile(4, 18);
export const WANDERING_CAT = houseTile(8, 16);

/** Everything else worth poking. */
export interface Curio {
  readonly label: string;
  readonly lines: readonly string[];
  readonly link?: { readonly label: string; readonly href: string };
  readonly action?: 'toggle-night' | 'toggle-radio';
}

export const CURIOS: Readonly<Record<string, Curio>> = {
  bed: {
    label: 'Bed',
    lines: ['Five more minutes…', 'Oh. It’s a different time of day now.'],
    action: 'toggle-night',
  },
  television: {
    label: 'TV',
    lines: ['LazyRoom is on. It’s a house inside the house, for hanging out with your housemates.'],
    link: { label: 'See LazyRoom', href: 'https://github.com/spencerrjenkins/lazyroom' },
  },
  globe: {
    label: 'Globe',
    lines: [
      'Some passports open more of this than others. How much more depends on how you count.',
    ],
    link: {
      label: 'Read the passport story',
      href: 'https://spencerrjenkins.github.io/adjusted-henley-index/',
    },
  },
  'record-player': {
    label: 'Record player',
    lines: ['You drop the needle.'],
    action: 'toggle-radio',
  },
  'record-crate': {
    label: 'Records',
    lines: ['Filed alphabetically. Working at Rasputin Music leaves a mark on a person.'],
  },
  guitar: { label: 'Guitar', lines: ['Nearly in tune.'] },
  speaker: { label: 'Speaker', lines: ['It goes up to ten. Ten is plenty.'] },
  fridge: {
    label: 'Fridge',
    lines: ['A note on the door says: “Left shelf is FOOD. Right shelf is NOT FOOD.”'],
  },
  stove: { label: 'Stove', lines: ['Soup. Probably soup.'] },
  'kitchen-counter': {
    label: 'Sink',
    lines: ['The dishes are soaking. They have been soaking for some time.'],
  },
  'dining-table': {
    label: 'Table',
    lines: ['One fried egg and a half-finished crossword. 12 across is “eigenvalue”.'],
  },
  bookcase: {
    label: 'Bookcase',
    lines: ['Physical chemistry, graph theory, a French novel and a German dictionary.'],
  },
  whiteboard: {
    label: 'Whiteboard',
    lines: ['A graph with three nodes. Underneath, in small letters: “but what if FOUR”.'],
  },
  fireplace: { label: 'Fireplace', lines: ['Warm. The cats have already called dibs.'] },
  couch: {
    label: 'Couch',
    lines: ['Extremely comfortable. You could lose an afternoon in there.'],
  },
  beanbag: { label: 'Beanbag', lines: ['Easy to get into. Hard to get out of.'] },
  'crate-stack': {
    label: 'Boxes',
    lines: ['“MISC CABLES”, and under it, “MORE MISC CABLES”.'],
  },
  'cat-bowls': { label: 'Cat bowls', lines: ['Half full. According to the cats, that’s empty.'] },
  'garden-bench': { label: 'Bench', lines: ['A good spot for watching the streetcar go by.'] },
};
