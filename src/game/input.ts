/** Held movement keys and the interact key, ignored while the visitor is using a control. */

const MOVES: Readonly<Record<string, readonly [number, number]>> = {
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
};
const INTERACT: ReadonlySet<string> = new Set(['KeyE', 'Enter', 'Space']);

export class Keyboard {
  private readonly held = new Set<string>();

  constructor(isActive: () => boolean, onInteract: () => void) {
    window.addEventListener('keydown', (event) => {
      if (!isActive() || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.code in MOVES) {
        this.held.add(event.code);
        event.preventDefault();
      } else if (INTERACT.has(event.code) && !event.repeat) {
        // Enter and Space belong to whichever button has the focus.
        const onControl = (event.target as Element).closest?.('button, a, input');
        if (onControl && event.code !== 'KeyE') return;
        event.preventDefault();
        onInteract();
      }
    });
    window.addEventListener('keyup', (event) => this.held.delete(event.code));
    window.addEventListener('blur', () => this.held.clear());
  }

  release(): void {
    this.held.clear();
  }

  /** The direction being held, at unit length. */
  get direction(): readonly [number, number] {
    let [x, y] = [0, 0];
    for (const code of this.held) {
      const [dx, dy] = MOVES[code] as readonly [number, number];
      x += dx;
      y += dy;
    }
    const length = Math.hypot(x, y) || 1;
    return [x / length, y / length];
  }
}
