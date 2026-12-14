import { effects } from '../audio/effects.ts';
import type { Curio } from '../world/spots.ts';
import { byId } from './dom.ts';

const LETTERS_PER_SECOND = 55;

/** The message box along the bottom of the screen. */
export class Speech {
  private readonly box = byId('speech');
  private readonly text = byId('speech-text');
  private readonly link = byId<HTMLAnchorElement>('speech-link');
  private readonly next = byId<HTMLButtonElement>('speech-next');
  private readonly instant: boolean;
  private lines: readonly string[] = [];
  private curioLink: Curio['link'];
  private timer: number | undefined;

  constructor(instant: boolean) {
    this.instant = instant;
    this.next.addEventListener('click', () => this.advance());
    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.isOpen) this.hide();
      // Keyboard visitors can keep tapping the key they interacted with.
      if (event.code === 'KeyE' && !event.repeat && this.isOpen) {
        // The game listens for this key too, and would start the conversation again.
        event.stopImmediatePropagation();
        this.advance();
      }
    });
    // A click on the room moves the message along, before the game can act on it.
    byId('game').addEventListener(
      'click',
      (event) => {
        if (!this.isOpen) return;
        event.stopPropagation();
        this.advance();
      },
      { capture: true },
    );
  }

  get isOpen(): boolean {
    return !this.box.hidden;
  }

  say(lines: readonly string[], link?: Curio['link']): void {
    this.lines = lines;
    this.curioLink = link;
    this.box.hidden = false;
    this.show();
    // Wait a moment, or the key press that opened the box would also press the button.
    window.setTimeout(() => this.next.focus({ preventScroll: true }), 60);
  }

  hide(): void {
    window.clearInterval(this.timer);
    this.timer = undefined;
    this.box.hidden = true;
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }

  private advance(): void {
    if (this.timer !== undefined) {
      this.finishLine();
      return;
    }
    this.lines = this.lines.slice(1);
    if (this.lines.length > 0) this.show();
    else this.hide();
  }

  private show(): void {
    const [line = ''] = this.lines;
    const isLast = this.lines.length === 1;
    this.link.hidden = !(isLast && this.curioLink);
    if (this.curioLink) {
      this.link.href = this.curioLink.href;
      this.link.textContent = this.curioLink.label;
    }
    this.next.textContent = isLast ? 'Done' : 'Next';

    // Lay the whole line out at once, and reveal it, so words never jump between rows.
    const shown = document.createElement('span');
    const rest = document.createElement('span');
    rest.className = 'unread';
    rest.textContent = line;
    this.text.replaceChildren(shown, rest);
    window.clearInterval(this.timer);
    if (this.instant) return;
    // Go by the clock, not by ticks, so a busy computer does not slow the reading down.
    const started = performance.now();
    let ticks = 0;
    this.timer = window.setInterval(() => {
      const count = Math.ceil(((performance.now() - started) / 1000) * LETTERS_PER_SECOND);
      shown.textContent = line.slice(0, count);
      rest.textContent = line.slice(count);
      if (ticks++ % 3 === 0) effects.text();
      if (count >= line.length) this.finishLine();
    }, 1000 / LETTERS_PER_SECOND);
  }

  private finishLine(): void {
    window.clearInterval(this.timer);
    this.timer = undefined;
    this.text.textContent = this.lines[0] ?? '';
  }
}
