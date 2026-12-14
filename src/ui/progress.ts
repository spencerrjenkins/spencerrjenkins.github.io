import { isStationId, STATIONS, type StationId } from '../content/stations.ts';

const KEY = 'visited-stations';

/** Remembers which stations have been seen. Works without storage, just more forgetfully. */
export class Progress {
  readonly visited: Set<StationId>;

  constructor() {
    let saved: string[] = [];
    try {
      saved = (localStorage.getItem(KEY) ?? '').split(',');
    } catch {
      // Storage is blocked. Start fresh.
    }
    this.visited = new Set(saved.filter(isStationId));
  }

  /** Records a visit. Returns true if it completed the tour. */
  add(id: StationId): boolean {
    if (this.visited.has(id)) return false;
    this.visited.add(id);
    try {
      localStorage.setItem(KEY, [...this.visited].join(','));
    } catch {
      // As above.
    }
    return this.visited.size === STATIONS.length;
  }
}
