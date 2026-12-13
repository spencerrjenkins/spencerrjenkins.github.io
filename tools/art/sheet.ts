import { Canvas } from './canvas.ts';

export interface Animation {
  readonly from: number;
  readonly to: number;
  readonly speed: number;
  readonly loop: boolean;
}

/** One named sprite: equally sized frames, plus any animations over them. */
export interface SpriteSheet {
  readonly frames: readonly Canvas[];
  readonly anims?: Readonly<Record<string, Animation>>;
}

export type SpriteBook = Readonly<Record<string, SpriteSheet>>;

export const still = (frame: Canvas): SpriteSheet => ({ frames: [frame] });

/** A single looping animation across all of the frames. */
export const loop = (name: string, speed: number, frames: readonly Canvas[]): SpriteSheet => ({
  frames,
  anims: { [name]: { from: 0, to: frames.length - 1, speed, loop: true } },
});

export function flipped(source: Canvas): Canvas {
  return new Canvas(source.width, source.height).blit(source, 0, 0, true);
}
