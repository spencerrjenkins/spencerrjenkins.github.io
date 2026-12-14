/** A tiny RGBA pixel canvas with the handful of operations pixel art needs. */

export type Color = string;
type Rgba = readonly [number, number, number, number];

const cache = new Map<string, Rgba>();

/** Parses `#rrggbb` or `#rrggbbaa`. */
function parse(color: Color): Rgba {
  let value = cache.get(color);
  if (!value) {
    const n = (i: number) => Number.parseInt(color.slice(i, i + 2), 16);
    value = [n(1), n(3), n(5), color.length > 7 ? n(7) : 255];
    if (value.some(Number.isNaN)) throw new Error(`Bad color: ${color}`);
    cache.set(color, value);
  }
  return value;
}

export class Canvas {
  readonly data: Uint8Array;
  readonly width: number;
  readonly height: number;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.data = new Uint8Array(width * height * 4);
  }

  private inside(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.width && y < this.height;
  }

  alpha(x: number, y: number): number {
    return this.inside(x, y) ? (this.data[(y * this.width + x) * 4 + 3] as number) : 0;
  }

  px(x: number, y: number, color: Color): this {
    const [r, g, b, a] = parse(color);
    this.blend(Math.round(x), Math.round(y), r, g, b, a);
    return this;
  }

  private blend(x: number, y: number, r: number, g: number, b: number, a: number): void {
    if (a === 0 || !this.inside(x, y)) return;
    const i = (y * this.width + x) * 4;
    const d = this.data;
    const under = ((d[i + 3] as number) / 255) * (1 - a / 255);
    const out = a / 255 + under;
    const mix = (top: number, j: number) =>
      Math.round(((top * a) / 255 + (d[i + j] as number) * under) / out);
    d.set([mix(r, 0), mix(g, 1), mix(b, 2), Math.round(out * 255)], i);
  }

  rect(x: number, y: number, w: number, h: number, color: Color): this {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, color);
    return this;
  }

  hline(x: number, y: number, w: number, color: Color): this {
    return this.rect(x, y, w, 1, color);
  }

  vline(x: number, y: number, h: number, color: Color): this {
    return this.rect(x, y, 1, h, color);
  }

  frame(x: number, y: number, w: number, h: number, color: Color): this {
    this.hline(x, y, w, color).hline(x, y + h - 1, w, color);
    return this.vline(x, y, h, color).vline(x + w - 1, y, h, color);
  }

  /** A filled rectangle with the four corner pixels left out. */
  round(x: number, y: number, w: number, h: number, color: Color): this {
    this.rect(x + 1, y, w - 2, h, color);
    return this.rect(x, y + 1, w, h - 2, color);
  }

  /** A filled ellipse inscribed in the given box. */
  ellipse(x: number, y: number, w: number, h: number, color: Color): this {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = (i + 0.5 - w / 2) / (w / 2);
        const dy = (j + 0.5 - h / 2) / (h / 2);
        if (dx * dx + dy * dy <= 1) this.px(x + i, y + j, color);
      }
    }
    return this;
  }

  line(x0: number, y0: number, x1: number, y1: number, color: Color): this {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= steps; i++) {
      this.px(x0 + ((x1 - x0) * i) / steps, y0 + ((y1 - y0) * i) / steps, color);
    }
    return this;
  }

  /** A checkerboard fill, for 16-bit style gradients. */
  dither(x: number, y: number, w: number, h: number, color: Color, phase = 0): this {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++)
        if ((x + i + y + j + phase) % 2 === 0) this.px(x + i, y + j, color);
    }
    return this;
  }

  /** Draws rows of characters, one pixel each, looked up in `key`. `.` is transparent. */
  ascii(x: number, y: number, rows: readonly string[], key: Readonly<Record<string, Color>>): this {
    for (const [j, row] of rows.entries()) {
      for (const [i, char] of [...row].entries()) {
        if (char === '.') continue;
        const color = key[char];
        if (!color) throw new Error(`No color for "${char}" in row ${j}: ${row}`);
        this.px(x + i, y + j, color);
      }
    }
    return this;
  }

  blit(source: Canvas, x: number, y: number, flip = false): this {
    for (let j = 0; j < source.height; j++) {
      for (let i = 0; i < source.width; i++) {
        const k = (j * source.width + (flip ? source.width - 1 - i : i)) * 4;
        const [r, g, b, a] = source.data.subarray(k, k + 4) as unknown as Rgba;
        this.blend(x + i, y + j, r, g, b, a);
      }
    }
    return this;
  }

  /** Surrounds every opaque shape with a one pixel outline. */
  outline(color: Color): this {
    const edge: [number, number][] = [];
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (this.alpha(x, y) > 0) continue;
        const touches =
          this.alpha(x - 1, y) === 255 ||
          this.alpha(x + 1, y) === 255 ||
          this.alpha(x, y - 1) === 255 ||
          this.alpha(x, y + 1) === 255;
        if (touches) edge.push([x, y]);
      }
    }
    for (const [x, y] of edge) this.px(x, y, color);
    return this;
  }
}

/** Draws a sprite on a fresh canvas. */
export function sprite(width: number, height: number, draw: (c: Canvas) => void): Canvas {
  const canvas = new Canvas(width, height);
  draw(canvas);
  return canvas;
}

/** A copy with every pixel drawn `scale` times as large. */
export function enlarged(source: Canvas, scale: number): Canvas {
  const canvas = new Canvas(source.width * scale, source.height * scale);
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const from = (Math.floor(y / scale) * source.width + Math.floor(x / scale)) * 4;
      canvas.data.set(source.data.subarray(from, from + 4), (y * canvas.width + x) * 4);
    }
  }
  return canvas;
}

/** A deterministic random source, so rebuilding the art never changes it. */
export function random(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
