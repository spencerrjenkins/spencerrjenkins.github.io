import type { KAPLAYCtx } from 'kaplay';
import { HOUSE_COLS, HOUSE_ROWS, MARGIN, TILE, WORLD } from '../world/plan.ts';

/** World pixels we try to keep in view. More than this and we zoom in. */
const VIEW = { width: 500, height: 300 } as const;
const STATION_ZOOM = 1.5;
/** What the welcome screen frames: the whole house and its front garden. */
const HOUSE = {
  width: (HOUSE_COLS + 2) * TILE,
  height: (HOUSE_ROWS + 1) * TILE,
  x: WORLD.width / 2,
  y: (MARGIN.top + HOUSE_ROWS / 2) * TILE,
} as const;

const clamp = (value: number, low: number, high: number) =>
  low > high ? (low + high) / 2 : Math.min(high, Math.max(low, value));

/** Follows a point, keeps pixels square, and leaves room for an open page. */
export class Camera {
  private x = 0;
  private y = 0;
  private zoom = 1;
  private zoomGoal = 1;
  private inset = 0;
  private insetGoal = 0;
  private overview = true;
  private readonly k: KAPLAYCtx;
  private readonly density: number;
  private readonly instant: boolean;

  constructor(k: KAPLAYCtx, density: number, instant: boolean) {
    this.k = k;
    this.density = density;
    this.instant = instant;
  }

  /** CSS pixels per world pixel, rounded so each is a whole number of device pixels. */
  private get baseScale(): number {
    const [w, h] = [this.k.width(), this.k.height()];
    const fit = Math.max(2, Math.min(w / VIEW.width, h / VIEW.height));
    const cover = Math.max(w / WORLD.width, h / WORLD.height);
    const device = Math.max(Math.round(fit * this.density), Math.ceil(cover * this.density));
    return device / this.density;
  }

  /** Stops framing the whole house, and starts following the character. */
  enter(): void {
    if (!this.overview) return;
    this.zoom = this.overviewScale / this.baseScale;
    this.overview = false;
  }

  private get overviewScale(): number {
    const [w, h] = [this.k.width(), this.k.height()];
    const fit = Math.min(w / HOUSE.width, h / HOUSE.height);
    const cover = Math.max(w / WORLD.width, h / WORLD.height);
    return Math.max(Math.floor(fit * this.density), Math.ceil(cover * this.density)) / this.density;
  }

  /** Closes in on a station, keeping it centered in the space left of the page. */
  focus(coveredOnRight: number): void {
    this.zoomGoal = STATION_ZOOM;
    this.insetGoal = coveredOnRight;
  }

  release(): void {
    this.zoomGoal = 1;
    this.insetGoal = 0;
  }

  update(target: { x: number; y: number }, seconds: number, snap = false): void {
    if (this.overview) {
      this.x = HOUSE.x;
      this.y = HOUSE.y;
      this.look(this.overviewScale, HOUSE.x, HOUSE.y);
      return;
    }
    const ease = snap || this.instant ? 1 : 1 - Math.exp(-seconds * 6);
    this.zoom += (this.zoomGoal - this.zoom) * ease;
    if (Math.abs(this.zoomGoal - this.zoom) < 0.004) this.zoom = this.zoomGoal;
    this.inset += (this.insetGoal - this.inset) * ease;

    const device = this.baseScale * this.zoom * this.density;
    const settled = this.zoom === this.zoomGoal;
    const scale = (settled ? Math.round(device) : device) / this.density;
    const halfWidth = this.k.width() / 2 / scale;
    const halfHeight = this.k.height() / 2 / scale;
    const shift = this.inset / 2 / scale;
    const goalX = clamp(target.x + shift, halfWidth, WORLD.width - halfWidth + shift * 2);
    const goalY = clamp(target.y - 12, halfHeight, WORLD.height - halfHeight);
    this.x += (goalX - this.x) * ease;
    this.y += (goalY - this.y) * ease;

    this.look(scale, this.x, this.y);
  }

  /** Points the camera, landing exactly on device pixels so the art never shimmers. */
  private look(scale: number, x: number, y: number): void {
    const grid = scale * this.density;
    const align = (center: number, half: number) =>
      Math.round((center - half) * grid) / grid + half;
    this.k.setCamScale(scale);
    this.k.setCamPos(align(x, this.k.width() / 2 / scale), align(y, this.k.height() / 2 / scale));
  }
}
