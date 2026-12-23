import type { GameEvent } from '../core/step.ts';
import { chordNotes, hz, parseMelody, SONGS, type SongName } from './songs.ts';

type Ctx = BaseAudioContext;
interface Tone { type?: OscillatorType; from: number; to?: number; len: number; gain: number; attack?: number }

export function tone(ctx: Ctx, out: AudioNode, at: number, { type = 'sine', from, to = from, len, gain, attack = 0.006 }: Tone) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, at + len);
  env.gain.setValueAtTime(0.0001, at);
  env.gain.exponentialRampToValueAtTime(gain, at + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, at + len);
  osc.connect(env).connect(out);
  osc.start(at);
  osc.stop(at + len + 0.02);
}

const noiseOf = new WeakMap<Ctx, AudioBuffer>();
function noise(ctx: Ctx, out: AudioNode, at: number, len: number, gain: number, freq: number) {
  let buffer = noiseOf.get(ctx);
  if (!buffer) {
    buffer = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
    const d = buffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noiseOf.set(ctx, buffer);
  }
  const src = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const env = ctx.createGain();
  src.buffer = buffer;
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  env.gain.setValueAtTime(gain, at);
  env.gain.exponentialRampToValueAtTime(0.0001, at + len);
  src.connect(filter).connect(env).connect(out);
  src.start(at);
  src.stop(at + len);
}

const parsed = new Map<SongName, ReturnType<typeof parseMelody>>();

/** 曲の1マス分を鳴らし、次のマスまでの秒数を返す */
export function playCell(ctx: Ctx, out: AudioNode, name: SongName, cell: number, at: number): number {
  const song = SONGS[name];
  if (!parsed.has(name)) parsed.set(name, parseMelody(song.melody));
  const melody = parsed.get(name)!;
  const i = cell % melody.length;
  const beat = i % 8;
  const base = 30 / song.bpm;
  const chord = chordNotes(song.chords[Math.floor(i / 8)]);

  const note = melody[i];
  if (note) {
    const len = note.len * base * 0.95;
    tone(ctx, out, at, { type: song.lead, from: hz(note.midi), len: len + 0.06, gain: song.lead === 'square' ? 0.07 : 0.2, attack: song.beat === 'none' ? 0.05 : 0.01 });
  }
  if (beat === 0 || beat === 4) {
    const root = chord[beat === 0 ? 0 : 2] + 36;
    tone(ctx, out, at, { type: 'triangle', from: hz(root > 47 ? root - 12 : root), len: base * 3, gain: 0.26 });
  }
  if (song.beat === 'none' ? beat % 2 === 0 : beat % 4 === 2)
    for (const n of song.beat === 'none' ? [chord[(beat / 2) % 3]] : chord)
      tone(ctx, out, at, { type: 'triangle', from: hz(n + 60), len: base * (song.beat === 'none' ? 3 : 1), gain: 0.06 });
  if (song.beat === 'bounce' && beat % 2 === 1) noise(ctx, out, at, 0.05, 0.09, 7000);
  if (song.beat === 'soft' && beat % 4 === 2) noise(ctx, out, at, 0.07, 0.06, 5000);
  if (song.beat === 'tick') noise(ctx, out, at, 0.03, beat % 4 === 0 ? 0.2 : 0.09, beat % 4 === 0 ? 2200 : 3400);

  return base * (1 + (i % 2 === 0 ? song.swing : -song.swing));
}

export type Sound = Exclude<GameEvent['type'], 'land'> | 'cleared' | 'failed' | 'tap';

/** n はビスケットなら連続で取った数、メダルなら何枚目か */
export function playSound(ctx: Ctx, out: AudioNode, sound: Sound, at: number, n = 0) {
  const t = (o: Tone, delay = 0) => tone(ctx, out, at + delay, o);
  const run = (notes: number[], gap: number, o: Omit<Tone, 'from'>) => notes.forEach((m, i) => t({ ...o, from: hz(m) }, i * gap));
  switch (sound) {
    case 'jump': return t({ type: 'triangle', from: 300, to: 620, len: 0.14, gain: 0.3 });
    case 'kick': t({ type: 'triangle', from: 420, to: 820, len: 0.13, gain: 0.3 }); return noise(ctx, out, at, 0.05, 0.35, 900);
    case 'spin': return t({ from: 520, to: 1050, len: 0.28, gain: 0.2, attack: 0.05 });
    case 'hop': return t({ from: 260, to: 400, len: 0.1, gain: 0.2 });
    case 'climb': return t({ from: 200, to: 280, len: 0.06, gain: 0.16 });
    case 'biscuit': return t({ from: hz(84 + [0, 2, 4, 7, 9, 12][Math.min(n, 5)]), len: 0.12, gain: 0.16 });
    case 'medal': return run([72, 76, 79, 84].map((m) => m + n), 0.07, { type: 'triangle', len: 0.3, gain: 0.24 });
    case 'stomp': t({ type: 'triangle', from: 260, to: 620, len: 0.13, gain: 0.2 }); return t({ type: 'triangle', from: 780, to: 1040, len: 0.1, gain: 0.12 }, 0.1);
    case 'hurt': // 「くぅん」と下がる声
      t({ type: 'triangle', from: 760, to: 420, len: 0.2, gain: 0.3 });
      return t({ type: 'triangle', from: 620, to: 330, len: 0.26, gain: 0.24 }, 0.16);
    case 'float': return t({ from: 330, to: 660, len: 0.6, gain: 0.14, attack: 0.15 });
    case 'drop': return t({ from: 700, to: 350, len: 0.12, gain: 0.18 });
    case 'cleared': run([67, 72, 76, 74, 79, 84], 0.13, { type: 'triangle', len: 0.36, gain: 0.28 }); return run([60, 64, 67], 0, { type: 'triangle', len: 1.4, gain: 0.1 });
    case 'failed': return run([69, 65, 62, 57], 0.18, { type: 'triangle', len: 0.34, gain: 0.26 });
    case 'tap': return t({ from: 660, to: 880, len: 0.07, gain: 0.14 });
  }
}
