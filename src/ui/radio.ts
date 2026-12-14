import { radio, SONGS } from '../audio/radio.ts';
import { button, byId } from './dom.ts';

/** The list of house songs, each with a play button. */
export function mountRadio(): void {
  for (const { id, title, note } of SONGS) {
    const row = document.createElement('div');
    const name = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = title;
    name.append(strong, ` ${note}`);
    const toggle = button('', () => (radio.playing === id ? radio.stop() : radio.play(id)));
    const refresh = () => {
      const on = radio.playing === id;
      toggle.textContent = on ? 'Stop' : 'Play';
      toggle.setAttribute('aria-label', `${on ? 'Stop' : 'Play'} ${title}`);
      row.classList.toggle('playing', on);
    };
    radio.onChange(refresh);
    refresh();
    row.append(toggle, name);
    byId('radio').append(row);
  }
}
