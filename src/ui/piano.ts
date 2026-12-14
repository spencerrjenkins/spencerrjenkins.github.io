import { playPianoNote } from '../audio/engine.ts';
import { byId } from './dom.ts';

interface Key {
  readonly note: number;
  readonly name: string;
  readonly code: string;
  readonly black?: true;
}

const KEYS: readonly Key[] = [
  { note: 60, name: 'C', code: 'KeyA' },
  { note: 61, name: 'C sharp', code: 'KeyW', black: true },
  { note: 62, name: 'D', code: 'KeyS' },
  { note: 63, name: 'D sharp', code: 'KeyE', black: true },
  { note: 64, name: 'E', code: 'KeyD' },
  { note: 65, name: 'F', code: 'KeyF' },
  { note: 66, name: 'F sharp', code: 'KeyT', black: true },
  { note: 67, name: 'G', code: 'KeyG' },
  { note: 68, name: 'G sharp', code: 'KeyY', black: true },
  { note: 69, name: 'A', code: 'KeyH' },
  { note: 70, name: 'A sharp', code: 'KeyU', black: true },
  { note: 71, name: 'B', code: 'KeyJ' },
  { note: 72, name: 'High C', code: 'KeyK' },
];

/** A playable octave. `isOpen` says whether the music page is the one on screen. */
export function mountPiano(isOpen: () => boolean): void {
  const byCode = new Map<string, { press: () => void; release: () => void }>();
  const keys = KEYS.map(({ note, name, code, black }) => {
    const key = document.createElement('button');
    key.type = 'button';
    key.className = black ? 'key black' : 'key';
    key.setAttribute('aria-label', name);
    const hint = document.createElement('span');
    hint.textContent = code.slice(3);
    key.append(hint);

    const press = () => {
      playPianoNote(note);
      key.classList.add('down');
    };
    const release = () => key.classList.remove('down');
    byCode.set(code, { press, release });
    key.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      press();
    });
    for (const type of ['pointerup', 'pointerleave', 'pointercancel']) {
      key.addEventListener(type, release);
    }
    // Pressing Enter on a focused key arrives as a click with no pointer behind it.
    key.addEventListener('click', (event) => event.detail === 0 && playPianoNote(note));
    return key;
  });
  byId('piano').append(...keys);

  window.addEventListener('keydown', (event) => {
    if (!isOpen() || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    byCode.get(event.code)?.press();
  });
  window.addEventListener('keyup', (event) => byCode.get(event.code)?.release());
}
