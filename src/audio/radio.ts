import { audio, midiToHz, playTone } from './engine.ts';

/** Short looping tunes, written as one step per eighth note. */
export interface Song {
  readonly id: string;
  readonly title: string;
  readonly note: string;
  readonly beatsPerMinute: number;
  /** One chord per bar, as MIDI notes, lowest first. */
  readonly chords: readonly (readonly number[])[];
  /** Eight steps per bar. Null is a rest. */
  readonly melody: readonly (number | null)[];
}

const _ = null;

export const SONGS: readonly Song[] = [
  {
    id: 'morning',
    title: 'Coffee, Then Trains',
    note: 'For daytime puttering',
    beatsPerMinute: 92,
    chords: [
      [48, 64, 67, 71],
      [45, 60, 64, 67],
      [50, 65, 69, 72],
      [43, 59, 65, 69],
      [52, 62, 67, 71],
      [45, 61, 64, 67],
      [50, 65, 69, 72],
      [43, 59, 62, 65],
    ],
    // biome-ignore format: one bar per line
    melody: [
      76, _, 79, _, 83, 81, 79, _,
      76, _, _, 72, 74, _, 76, _,
      77, _, 81, _, 84, 83, 81, _,
      79, _, _, _, 77, 76, 74, _,
      79, _, 83, _, 86, _, 83, 79,
      76, _, 73, _, 76, _, 79, _,
      77, _, 76, 74, 72, _, 74, _,
      71, _, 74, _, 72, _, _, _,
    ],
  },
  {
    id: 'evening',
    title: 'Last Streetcar Home',
    note: 'For after dark',
    beatsPerMinute: 70,
    chords: [
      [45, 60, 64, 71],
      [41, 60, 64, 69],
      [48, 59, 64, 67],
      [43, 59, 62, 69],
      [50, 60, 65, 69],
      [41, 57, 64, 69],
      [52, 59, 62, 67],
      [52, 59, 62, 68],
    ],
    // biome-ignore format: one bar per line
    melody: [
      _, _, 76, _, 74, _, 71, _,
      72, _, _, _, 69, _, _, _,
      _, _, 67, _, 71, _, 74, _,
      69, _, _, _, _, _, _, _,
      _, _, 77, _, 76, _, 72, _,
      74, _, 72, _, 69, _, _, _,
      71, _, _, 67, _, _, 71, _,
      68, _, _, _, _, _, _, _,
    ],
  },
];

const LOOK_AHEAD = 0.3;

type Listener = (playing: string | undefined) => void;

/** Plays one song at a time, scheduling a little ahead so timing stays steady. */
class Radio {
  private song: Song | undefined;
  private timer: number | undefined;
  private step = 0;
  private nextStepAt = 0;
  private output: GainNode | undefined;
  private readonly listeners = new Set<Listener>();

  get playing(): string | undefined {
    return this.song?.id;
  }

  onChange(listener: Listener): void {
    this.listeners.add(listener);
  }

  play(id: string): void {
    const song = SONGS.find((candidate) => candidate.id === id);
    if (!song || this.song === song) return;
    this.silence();
    const { context, master } = audio();
    this.song = song;
    this.step = 0;
    this.nextStepAt = context.currentTime + 0.06;
    this.output = context.createGain();
    this.output.gain.value = 0.55;
    this.output.connect(master);
    this.timer = window.setInterval(() => this.schedule(), 80);
    this.notify();
  }

  stop(): void {
    this.silence();
    this.notify();
  }

  private silence(): void {
    window.clearInterval(this.timer);
    const { output } = this;
    if (output) {
      const { context } = audio();
      output.gain.setTargetAtTime(0, context.currentTime, 0.06);
      window.setTimeout(() => output.disconnect(), 500);
    }
    this.song = undefined;
    this.output = undefined;
  }

  private notify(): void {
    for (const listener of this.listeners) listener(this.playing);
  }

  private schedule(): void {
    const { song, output } = this;
    if (!song || !output) return;
    const { context } = audio();
    const stepLength = 60 / song.beatsPerMinute / 2;
    // After the tab has been asleep, carry on from now instead of rushing to catch up.
    if (this.nextStepAt < context.currentTime - 0.2) this.nextStepAt = context.currentTime + 0.05;
    while (this.nextStepAt < context.currentTime + LOOK_AHEAD) {
      this.playStep(song, output, this.step, this.nextStepAt, stepLength);
      this.step = (this.step + 1) % (song.chords.length * 8);
      this.nextStepAt += stepLength;
    }
  }

  private playStep(song: Song, output: GainNode, step: number, at: number, length: number): void {
    const chord = song.chords[Math.floor(step / 8)] as readonly number[];
    const beat = step % 8;
    const play = (note: number, steps: number, volume: number, wave: OscillatorType) =>
      playTone({ hz: midiToHz(note), at, length: steps * length, volume, wave }, output);

    if (beat === 0 || beat === 5) play((chord[0] as number) - 12, 2.6, 0.32, 'triangle');
    const voices = chord.slice(1);
    play(voices[beat % voices.length] as number, 1.4, 0.07, 'square');
    const note = song.melody[step];
    if (typeof note === 'number') {
      play(note, 2.4, 0.17, 'triangle');
      play(note + 12, 0.8, 0.025, 'square');
    }
  }
}

export const radio = new Radio();
