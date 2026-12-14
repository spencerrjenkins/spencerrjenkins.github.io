import { audio, playTone } from './engine.ts';

let enabled = false;

export function setEffectsEnabled(value: boolean): void {
  enabled = value;
}

const blip = (notes: readonly number[], gap: number, volume = 0.12) => {
  if (!enabled) return;
  const now = audio().context.currentTime;
  for (const [i, hz] of notes.entries()) {
    playTone({ hz, at: now + i * gap, length: 0.09, volume, wave: 'square' });
  }
};

export const effects = {
  select: () => blip([523, 784], 0.05),
  open: () => blip([392, 523, 659, 784], 0.045),
  close: () => blip([659, 440], 0.05),
  text: () => blip([600], 0, 0.04),
  finish: () => blip([523, 659, 784, 1047, 784, 1047], 0.09),
  meow: () => {
    if (!enabled) return;
    const { context, master } = audio();
    const throat = context.createBiquadFilter();
    throat.type = 'bandpass';
    throat.Q.value = 2.5;
    const now = context.currentTime;
    throat.frequency.setValueAtTime(900, now);
    throat.frequency.linearRampToValueAtTime(1900, now + 0.15);
    throat.frequency.linearRampToValueAtTime(800, now + 0.5);
    throat.connect(master);
    playTone(
      { hz: 560, glideTo: 720, at: now, length: 0.2, volume: 0.4, wave: 'sawtooth', attack: 0.05 },
      throat,
    );
    playTone(
      {
        hz: 720,
        glideTo: 430,
        at: now + 0.14,
        length: 0.4,
        volume: 0.5,
        wave: 'sawtooth',
        attack: 0.04,
      },
      throat,
    );
  },
};
