import { STATIONS, type StationId } from '../content/stations.ts';
import { byId } from './dom.ts';

/**
 * The window a page opens in. Pages live in the document as ordinary sections, and
 * are moved into the dialog while it is open, so there is only one copy of the content.
 */
export class Panel {
  private readonly dialog = byId<HTMLDialogElement>('panel');
  private readonly body = byId('panel-body');
  private current: StationId | undefined;

  constructor(onClose: () => void) {
    byId('panel-close').addEventListener('click', () => this.dialog.close());
    this.dialog.addEventListener('close', () => {
      this.restore();
      onClose();
    });
    // A click on the dialog itself, not its contents, is a click on the backdrop.
    this.dialog.addEventListener('click', (event) => {
      if (event.target === this.dialog) this.dialog.close();
    });
  }

  get isOpen(): boolean {
    return this.dialog.open;
  }

  /** How much of the right-hand side the window covers, or 0 when it fills the screen. */
  get inset(): number {
    return window.matchMedia('(min-width: 1000px)').matches ? window.innerWidth * 0.56 : 0;
  }

  open(id: StationId): void {
    if (this.current === id) return;
    this.restore();
    this.current = id;
    const page = byId(id);
    this.body.replaceChildren(page);
    this.dialog.dataset.page = id;
    this.dialog.setAttribute('aria-labelledby', `${id}-title`);
    if (!this.dialog.open) this.dialog.showModal();
    this.body.scrollTop = 0;
    byId(`${id}-title`).focus();
  }

  close(): void {
    if (this.dialog.open) this.dialog.close();
  }

  /** Puts the page back where it came from, in tour order. */
  private restore(): void {
    if (!this.current) return;
    const page = byId(this.current);
    const following = STATIONS.slice(STATIONS.findIndex(({ id }) => id === this.current) + 1);
    const next = following.map(({ id }) => document.getElementById(id)).find(Boolean) ?? null;
    byId('pages').insertBefore(page, next);
    this.current = undefined;
  }
}
