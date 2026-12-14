import './styles/main.css';
import { effects, setEffectsEnabled } from './audio/effects.ts';
import { radio } from './audio/radio.ts';
import { isStationId, STATIONS, type StationId } from './content/stations.ts';
import { Game, type Hint } from './game/game.ts';
import { phaseAt } from './game/sky.ts';
import { button, byId } from './ui/dom.ts';
import { Panel } from './ui/panel.ts';
import { mountPiano } from './ui/piano.ts';
import { Progress } from './ui/progress.ts';
import { mountRadio } from './ui/radio.ts';
import { Speech } from './ui/speech.ts';
import type { Curio } from './world/spots.ts';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

/** The station named in the address, if there is one. */
function stationInAddress(): StationId | undefined {
  const id = location.hash.slice(1);
  return isStationId(id) ? id : undefined;
}

/** Shows the site as an ordinary page, without the game. */
function showPlain(): void {
  root.classList.replace('game', 'plain');
}

async function startGame(): Promise<void> {
  const progress = new Progress();
  const speech = new Speech(reducedMotion);
  const welcome = byId('welcome');
  const label = byId('label');
  let finishedTour = false;

  const panel = new Panel(() => {
    effects.close();
    game.leave();
    if (stationInAddress()) history.pushState(null, '', location.pathname + location.search);
    if (finishedTour) {
      finishedTour = false;
      effects.finish();
      game.celebrate();
      speech.say(['That’s the whole house!', 'Thanks for coming over. Stay as long as you like.']);
    }
  });

  function open(id: StationId): void {
    if (stationInAddress() !== id) history.pushState(null, '', `#${id}`);
    effects.open();
    panel.open(id);
    finishedTour = progress.add(id) || finishedTour;
    game.markVisited(progress.visited);
    refreshNav();
  }

  function inspect(curio: Curio): void {
    if (curio.action === 'toggle-night') game.toggleNight();
    if (curio.action === 'toggle-radio') {
      if (radio.playing) {
        radio.stop();
        speech.say(['You lift the needle. Quiet again.']);
        return;
      }
      radio.play(songForNow());
    }
    speech.say(curio.lines, curio.link);
  }

  function showHint(hint: Hint | undefined): void {
    label.hidden = !hint;
    if (!hint) return;
    label.textContent = hint.text;
    label.classList.toggle('nearby', hint.nearby);
    label.style.translate = `calc(${Math.round(hint.x)}px - 50%) calc(${Math.round(hint.y)}px - 100%)`;
  }

  const game = await Game.start(
    byId('game'),
    {
      onOpen: open,
      onCurio: inspect,
      onHint: showHint,
      onPet: effects.meow,
      isActive: () => !panel.isOpen && !speech.isOpen && welcome.hidden && isGameShown(),
      pageInset: () => panel.inset,
    },
    reducedMotion,
  );
  game.markVisited(progress.visited);

  // The station buttons, which double as a progress list.
  const nav = byId('stations');
  const links = STATIONS.map(({ id, nav: text, place }) => {
    const link = button(text, () => {
      welcome.hidden = true;
      speech.hide();
      effects.select();
      game.visit(id);
    });
    link.title = `Walk to ${place}`;
    nav.append(link);
    return { id, link };
  });
  function refreshNav(): void {
    for (const { id, link } of links) link.classList.toggle('visited', progress.visited.has(id));
  }
  refreshNav();

  const sound = byId<HTMLButtonElement>('sound');
  const setSound = (on: boolean) => {
    setEffectsEnabled(on);
    sound.setAttribute('aria-pressed', String(on));
    if (on) radio.play(songForNow());
    else radio.stop();
  };
  // Music started from the record player or the music page counts as sound being on.
  radio.onChange((playing) => {
    if (!playing) return;
    setEffectsEnabled(true);
    sound.setAttribute('aria-pressed', 'true');
  });
  sound.addEventListener('click', () => setSound(sound.getAttribute('aria-pressed') !== 'true'));

  byId('enter').addEventListener('click', () => {
    welcome.hidden = true;
    game.enter();
    effects.select();
  });

  mountPiano(() => panel.isOpen && stationInAddress() === 'music');
  mountRadio();

  // The address is the source of truth for which page is open.
  window.addEventListener('popstate', () => {
    const id = stationInAddress();
    if (!isGameShown()) return;
    if (id) game.visit(id, true);
    else panel.close();
  });

  const deepLink = stationInAddress();
  welcome.hidden = Boolean(deepLink);
  if (deepLink) game.visit(deepLink, true);
  else byId('enter').focus({ preventScroll: true });

  for (const id of ['plain-view', 'welcome-plain']) {
    byId(id).addEventListener('click', () => {
      setSound(false);
      game.leave();
      speech.hide();
      showPlain();
      window.scrollTo(0, 0);
    });
  }
  byId('game-view').addEventListener('click', () => {
    root.classList.replace('plain', 'game');
    welcome.hidden = true;
    game.enter();
    history.replaceState(null, '', location.pathname + location.search);
  });
  root.classList.add('ready');
}

const isGameShown = () => root.classList.contains('game');
const songForNow = () => (phaseAt(new Date()) === 'day' ? 'morning' : 'evening');

startGame().catch((error: unknown) => {
  // No WebGL, most likely. Everything is still readable.
  console.error('The house could not be built, so here is the plain page.', error);
  byId('game-view').hidden = true;
  showPlain();
});
