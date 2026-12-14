/** The seven stops on the house tour. Each one opens a page of the site. */
export const STATIONS = [
  { id: 'about', nav: 'About', title: 'About me', place: 'the armchair' },
  { id: 'code', nav: 'Code', title: 'Code', place: 'the computer' },
  { id: 'transit', nav: 'Maps', title: 'Maps & transit', place: 'the model railway' },
  { id: 'lab', nav: 'Research', title: 'Research', place: 'the lab bench' },
  { id: 'music', nav: 'Music', title: 'Music', place: 'the piano' },
  { id: 'cats', nav: 'Cats', title: 'Cats', place: 'the cats' },
  { id: 'contact', nav: 'Contact', title: 'Say hello', place: 'the mailbox' },
] as const;

export type StationId = (typeof STATIONS)[number]['id'];

export function isStationId(value: string): value is StationId {
  return STATIONS.some((station) => station.id === value);
}
