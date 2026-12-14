/** Every sound on the site, synthesized with Web Audio. Nothing is created until it is needed. */

let context: AudioContext | undefined;
let master: GainNode | undefined;

/** Must first be called from a click or key press, or browsers keep it silent. */
export function audio(): { context: AudioContext; master: GainNode } {
  if (!context || !master) {
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0.5;
    const limiter = context.createDynamicsCompressor();
    master.connect(limiter).connect(context.destination);
  }
  if (context.state === 'suspended') void context.resume();
  return { context, master };
}

export const midiToHz = (note: number) => 440 * 2 ** ((note - 69) / 12);

export interface Tone {
  readonly hz: number;
  readonly at?: number;
  readonly length: number;
  readonly volume: number;
  readonly wave?: OscillatorType;
  /** Frequency to glide to by the end. */
  readonly glideTo?: number;
  readonly attack?: number;
}

export function playTone(tone: Tone, output: AudioNode = audio().master): void {
  const { context } = audio();
  const start = tone.at ?? context.currentTime;
  const end = start + tone.length;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = tone.wave ?? 'triangle';
  oscillator.frequency.setValueAtTime(tone.hz, start);
  if (tone.glideTo) oscillator.frequency.exponentialRampToValueAtTime(tone.glideTo, end);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(tone.volume, start + (tone.attack ?? 0.008));
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  oscillator.connect(gain).connect(output);
  oscillator.start(start);
  oscillator.stop(end + 0.02);
}

/** A soft struck string: a fundamental with two quick-fading overtones. */
export function playPianoNote(note: number): void {
  const hz = midiToHz(note);
  playTone({ hz, length: 1.6, volume: 0.4 });
  playTone({ hz: hz * 2, length: 0.7, volume: 0.12, wave: 'sine' });
  playTone({ hz: hz * 3.01, length: 0.25, volume: 0.05, wave: 'sine' });
}
