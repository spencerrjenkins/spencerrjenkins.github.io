import kaplay, { type KAPLAYCtx, type SpriteAtlasData } from 'kaplay';
import atlas from '../assets/atlas.json';
import atlasUrl from '../assets/atlas.png';
import houseUrl from '../assets/house.png';
import nightUrl from '../assets/night.png';
import { STATIONS, type StationId } from '../content/stations.ts';
import { type Grid, houseGrid } from '../world/grid.ts';
import { houseTile, TILE, type Tile } from '../world/plan.ts';
import {
  CURIOS,
  type Curio,
  SLEEPING_CAT,
  START,
  STATION_SPOTS,
  WANDERING_CAT,
} from '../world/spots.ts';
import { Camera } from './camera.ts';
import { Cat, floatIcon } from './cat.ts';
import { Keyboard } from './input.ts';
import { Player } from './player.ts';
import { addFurniture, addTrains, LAYER, Lighting, type Placed } from './scenery.ts';
import { phaseAt } from './sky.ts';

/** How long to sit at a station before its page opens, in seconds. */
const SETTLE = 0.55;
const PET = 1.3;
/** How close you must be for the interact key to work, in pixels. */
const REACH = 30;

export interface Hint {
  readonly text: string;
  /** Position in CSS pixels, relative to the game. */
  readonly x: number;
  readonly y: number;
  readonly nearby: boolean;
}

export interface GameEvents {
  /** The character has arrived and settled: show this page. */
  onOpen(station: StationId): void;
  onCurio(curio: Curio): void;
  onHint(hint: Hint | undefined): void;
  onPet(): void;
  /** Whether the game, not a page or a message, should be taking input. */
  isActive(): boolean;
  /** How much of the right-hand side an open page covers, in CSS pixels. */
  pageInset(): number;
}

type Target =
  | { readonly kind: 'station'; readonly id: Exclude<StationId, 'cats'> }
  | { readonly kind: 'cat'; readonly cat: Cat }
  | { readonly kind: 'curio'; readonly curio: Curio; readonly placed: Placed };

interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Clickable {
  readonly target: Target;
  readonly bounds: Bounds;
}

const contains = (b: Bounds, x: number, y: number) =>
  x >= b.x && x < b.x + b.width && y >= b.y && y < b.y + b.height;

export class Game {
  private readonly k: KAPLAYCtx;
  private readonly events: GameEvents;
  private readonly grid: Grid = houseGrid();
  private readonly camera: Camera;
  private readonly keyboard: Keyboard;
  private readonly reducedMotion: boolean;
  private player!: Player;
  private lighting!: Lighting;
  private sleeper!: Cat;
  private wanderer!: Cat;
  private placed: readonly Placed[] = [];
  private heldCat: Cat | undefined;
  private pointer: { x: number; y: number } | undefined;
  private visited: ReadonlySet<StationId> = new Set();
  /** Goes up whenever plans change, so a late arrival knows it has been overtaken. */
  private errand = 0;

  /** Resolves once the art has loaded and the first frame can be drawn. */
  static async start(root: HTMLElement, events: GameEvents, reducedMotion: boolean): Promise<Game> {
    const density = Math.min(window.devicePixelRatio || 1, 3);
    const k = kaplay({
      root,
      global: false,
      debug: false,
      focus: false,
      crisp: true,
      texFilter: 'nearest',
      pixelDensity: density,
      background: [98, 163, 79],
      loadingScreen: false,
    });
    k.loadSpriteAtlas(atlasUrl, atlas as SpriteAtlasData);
    k.loadSprite('house', houseUrl);
    k.loadSprite('night', nightUrl);
    await new Promise<void>((resolve, reject) => {
      k.onLoad(resolve);
      k.onError(reject);
    });
    return new Game(k, density, events, reducedMotion);
  }

  private constructor(k: KAPLAYCtx, density: number, events: GameEvents, reducedMotion: boolean) {
    this.k = k;
    this.events = events;
    this.reducedMotion = reducedMotion;
    this.camera = new Camera(k, density, reducedMotion);
    this.keyboard = new Keyboard(
      () => events.isActive(),
      () => this.interactNearby(),
    );
    this.build();
    this.listen();
    this.camera.update(this.player.position, 0, true);
    k.onUpdate(() => this.update());
  }

  /** Leaves the welcome view and starts following the character. */
  enter(): void {
    this.camera.enter();
  }

  /** Walks to a station and opens its page. `instant` skips the walk. */
  visit(id: StationId, instant = false): void {
    this.enter();
    if (id === 'cats') this.visitCat(this.sleeper, instant);
    else this.visitStation(id, instant);
  }

  /** Stands up again after a page closes. */
  leave(): void {
    this.errand++;
    this.heldCat?.release();
    this.heldCat = undefined;
    this.player.standUp();
    this.camera.release();
  }

  markVisited(visited: ReadonlySet<StationId>): void {
    this.visited = visited;
  }

  toggleNight(): void {
    this.lighting.toggle();
  }

  celebrate(): void {
    if (this.reducedMotion) return;
    const { x, y } = this.player.position;
    for (let i = 0; i < 18; i++) {
      this.k.wait(i * 0.09, () => {
        const icon = this.k.choose(['heart', 'note']);
        floatIcon(this.k, icon, x + this.k.rand(-44, 44), y - this.k.rand(0, 40));
      });
    }
  }

  private build(): void {
    const { k, grid } = this;
    this.placed = addFurniture(k);
    addTrains(k, this.placed);
    this.lighting = new Lighting(k, phaseAt(new Date()));
    this.player = new Player(k, grid, START);
    this.sleeper = new Cat(k, grid, 'cat-grey', SLEEPING_CAT, false);
    this.wanderer = new Cat(k, grid, 'cat-orange', WANDERING_CAT, !this.reducedMotion);

    for (const { id } of STATIONS) {
      const marker = k.add([
        k.sprite('marker'),
        k.pos(0, 0),
        k.anchor('bot'),
        k.z(LAYER.icons),
        k.opacity(1),
      ]);
      marker.onUpdate(() => {
        marker.hidden = this.visited.has(id) || this.player.isBusy;
        const { x, y } = this.markerPoint(id);
        const bob = this.reducedMotion ? 0 : Math.round(Math.sin(k.time() * 4 + x) * 2);
        marker.pos = k.vec2(x, y + bob);
      });
    }
  }

  private markerPoint(id: StationId): { x: number; y: number } {
    if (id === 'cats') return { x: this.sleeper.walker.x, y: this.sleeper.walker.y - 16 };
    const [col, row] = STATION_SPOTS[id].marker;
    const corner = houseTile(0, 0);
    return { x: (corner.col + col) * TILE, y: (corner.row + row) * TILE };
  }

  private listen(): void {
    const { canvas } = this.k;
    const track = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      this.pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    canvas.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'mouse') track(event);
    });
    canvas.addEventListener('pointerleave', () => {
      this.pointer = undefined;
    });
    canvas.addEventListener('click', (event) => {
      if (!this.events.isActive()) return;
      track(event as PointerEvent);
      const point = this.pointerInWorld();
      if ((event as PointerEvent).pointerType !== 'mouse') this.pointer = undefined;
      if (point) this.tap(point.x, point.y);
    });
  }

  private pointerInWorld() {
    return this.pointer && this.k.toWorld(this.k.vec2(this.pointer.x, this.pointer.y));
  }

  private update(): void {
    const { k, player, events, keyboard } = this;
    const active = events.isActive();
    if (!active) keyboard.release();
    const direction = keyboard.direction;
    if (active && (direction[0] !== 0 || direction[1] !== 0)) {
      if (this.heldCat || player.isBusy) this.leave();
      this.errand++;
    }
    player.update(direction);
    this.camera.update(player.position, k.dt());
    this.hint(active);
  }

  // Finding things

  /** Everything that can be clicked, front to back. */
  private targets(): Clickable[] {
    const cats: Clickable[] = [this.wanderer, this.sleeper].map((cat) => ({
      target: { kind: 'cat', cat },
      bounds: { x: cat.walker.x - 13, y: cat.walker.y - 18, width: 26, height: 21 },
    }));
    const pieces = this.placed.flatMap((placed): Clickable[] => {
      const { sprite } = placed.item;
      if (sprite === 'cat-tree') {
        return [{ target: { kind: 'cat', cat: this.sleeper }, bounds: placed.bounds }];
      }
      for (const { id } of STATIONS) {
        if (id !== 'cats' && STATION_SPOTS[id].sprites.includes(sprite)) {
          return [{ target: { kind: 'station', id }, bounds: placed.bounds }];
        }
      }
      const curio = CURIOS[sprite];
      return curio ? [{ target: { kind: 'curio', curio, placed }, bounds: placed.bounds }] : [];
    });
    const front = ({ bounds }: Clickable) => bounds.y + bounds.height;
    return [...cats, ...pieces.sort((a, b) => front(b) - front(a))];
  }

  private targetAt(x: number, y: number) {
    return this.targets().find(({ bounds }) => contains(bounds, x, y));
  }

  private nearestTarget() {
    const { x, y } = this.player.walker;
    let best: Clickable | undefined;
    let shortest = REACH;
    for (const entry of this.targets()) {
      const { bounds } = entry;
      // Measure to the part that stands on the floor, not to the top of a tall sprite.
      const base = Math.max(bounds.y, bounds.y + bounds.height - 22);
      const dx = Math.max(bounds.x - x, 0, x - bounds.x - bounds.width);
      const dy = Math.max(base - y, 0, y - bounds.y - bounds.height);
      const distance = Math.hypot(dx, dy) - (entry.target.kind === 'curio' ? 0 : 4);
      if (distance < shortest) [best, shortest] = [entry, distance];
    }
    return best;
  }

  private labelFor(target: Target): string {
    if (target.kind === 'curio') return target.curio.label;
    const id = target.kind === 'cat' ? 'cats' : target.id;
    return STATIONS.find((station) => station.id === id)?.title ?? '';
  }

  private hint(active: boolean): void {
    const point = this.pointerInWorld();
    const hovered = active && point ? this.targetAt(point.x, point.y) : undefined;
    this.k.canvas.style.cursor = hovered ? 'pointer' : 'default';
    const near = active && !this.player.walker.isWalking && !this.player.isBusy;
    const found = hovered ?? (near ? this.nearestTarget() : undefined);
    if (!found) {
      this.events.onHint(undefined);
      return;
    }
    const { x, y, width } = found.bounds;
    const screen = this.k.toScreen(this.k.vec2(x + width / 2, y));
    this.events.onHint({
      text: this.labelFor(found.target),
      x: screen.x,
      y: screen.y,
      nearby: !hovered,
    });
  }

  // Going places

  private tap(x: number, y: number): void {
    const found = this.targetAt(x, y);
    if (found) {
      this.pursue(found.target);
      return;
    }
    const tile = { col: Math.floor(x / TILE), row: Math.floor(y / TILE) };
    const path = this.grid.findPath(this.player.walker.tile, tile);
    if (!path) return;
    this.leave();
    this.player.walkTo(path);
    this.showTarget(tile);
  }

  private interactNearby(): void {
    const found = this.nearestTarget();
    if (found) this.pursue(found.target);
  }

  private pursue(target: Target): void {
    if (target.kind === 'station') this.visitStation(target.id, false);
    else if (target.kind === 'cat') this.visitCat(target.cat, false);
    else this.visitCurio(target.curio, target.placed);
  }

  private visitStation(id: Exclude<StationId, 'cats'>, instant: boolean): void {
    const { stand, pose, facing, seat } = STATION_SPOTS[id];
    this.leave();
    this.travel(stand, instant, () => {
      this.player.settle(pose, facing, seat);
      this.openAfter(instant ? 0 : SETTLE, id);
      if (id === 'music' && !instant) this.sprinkle('note', 3);
    });
  }

  private visitCat(cat: Cat, instant: boolean): void {
    this.leave();
    cat.hold();
    this.heldCat = cat;
    const { col, row } = cat.walker.tile;
    const beside = [-1, 1].map((side) => ({ col: col + side, row }));
    const around = [-1, 0, 1].flatMap((dc) =>
      [-1, 1].map((dr) => ({ col: col + dc, row: row + dr })),
    );
    const from = this.player.walker.tile;
    const spot = this.grid.nearest(from, beside) ?? this.grid.nearest(from, around);
    if (!spot) {
      this.leave();
      return;
    }
    this.travel(spot, instant, () => {
      const { x } = cat.walker;
      this.player.settle('pet', x >= this.player.walker.x ? 'right' : 'left');
      cat.enjoy(this.player.walker.x);
      if (!instant) this.events.onPet();
      this.sprinkle('heart', 4, cat.walker);
      this.openAfter(instant ? 0 : PET, 'cats');
    });
  }

  private visitCurio(curio: Curio, { item, bounds }: Placed): void {
    this.leave();
    const { col, row } = houseTile(item.at[0], item.at[1]);
    const edge: Tile[] = [];
    for (let c = -1; c <= item.size[0]; c++) {
      for (let r = -1; r <= item.size[1]; r++) {
        // Not the corners: they look like standing next to it, not at it.
        const corner = (c === -1 || c === item.size[0]) && (r === -1 || r === item.size[1]);
        if (!corner) edge.push({ col: col + c, row: row + r });
      }
    }
    const spot = this.grid.nearest(this.player.walker.tile, edge);
    if (!spot) {
      this.events.onCurio(curio);
      return;
    }
    this.travel(spot, false, () => {
      const { walker } = this.player;
      const foot = { x: bounds.x + bounds.width / 2, y: (row + item.size[1] / 2) * TILE };
      walker.face(foot.x - walker.x, foot.y - walker.y);
      this.events.onCurio(curio);
    });
  }

  private travel(to: Tile, instant: boolean, onArrive: () => void): void {
    const errand = ++this.errand;
    const arrive = () => {
      if (errand === this.errand) onArrive();
    };
    const path = this.grid.findPath(this.player.walker.tile, to);
    if (instant || this.reducedMotion || !path) {
      this.player.walker.placeAt(to);
      arrive();
      if (instant) this.camera.update(this.player.position, 0, true);
    } else {
      this.player.walkTo(path, arrive);
    }
  }

  private openAfter(seconds: number, id: StationId): void {
    const { errand } = this;
    this.camera.focus(this.events.pageInset());
    this.k.wait(this.reducedMotion ? 0 : seconds, () => {
      if (errand === this.errand) this.events.onOpen(id);
    });
  }

  private sprinkle(sprite: string, count: number, at = this.player.position): void {
    if (this.reducedMotion) return;
    for (let i = 0; i < count; i++) {
      this.k.wait(i * 0.22, () => {
        floatIcon(this.k, sprite, at.x + this.k.rand(-8, 8), at.y - 18);
      });
    }
  }

  private showTarget({ col, row }: Tile): void {
    const ring = this.k.add([
      this.k.sprite('target', { anim: 'pulse' }),
      this.k.pos((col + 0.5) * TILE, (row + 1) * TILE - 5),
      this.k.anchor('center'),
      this.k.opacity(1),
      this.k.z(LAYER.flat + 1),
    ]);
    ring.onUpdate(() => {
      ring.opacity -= this.k.dt() * 1.6;
      if (ring.opacity <= 0) ring.destroy();
    });
  }
}
